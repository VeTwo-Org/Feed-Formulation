import { readdir, readFile, rm } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { scanTree } from "./forensics-scan";
import {
  findExactFileDuplicates,
  findNestedDuplication,
  findRecordOverlaps,
  isFeedMap,
  loadValidJson,
} from "./forensics-duplicates";
import { classifyAll, findCleanupIssues } from "./forensics-classify";
import { compareProvenance, findProvenanceGaps } from "./forensics-provenance";
import {
  materializeUniformEntry,
  planTransformations,
  planUniformCategories,
  previewDestination,
} from "./forensics-plan";
import {
  PREVIEW_README,
  buildReportJson,
  buildReportMarkdown,
  copyBytes,
  writeTextFile,
} from "./forensics-report";
import type { ReportJson } from "./forensics-report";

export interface AnalyzeResult {
  report: ReportJson;
  previewDir: string;
}

/**
 * Forensic analysis pipeline. READ-ONLY with respect to the input:
 * the only filesystem writes go under `outputDir`.
 *
 * Safety guards (fail before writing anything):
 * - input and output must resolve to different paths
 * - output must not resolve inside the input directory
 */
export async function analyzeData(
  inputDir: string,
  outputDir: string,
): Promise<AnalyzeResult> {
  const input = resolve(inputDir);
  const output = resolve(outputDir);

  if (input === output) {
    throw new Error("refusing to run: input and output paths are identical");
  }
  const rel = relative(input, output);
  if (rel === "" || (!rel.startsWith("..") && !rel.startsWith("/"))) {
    throw new Error(
      "refusing to run: output path resolves inside the input directory",
    );
  }

  // 1. Inventory (recursive, read-only).
  const scan = await scanTree(input);

  // 2. Load valid JSON once; keep raw text for content checks.
  const parsed = await loadValidJson(input, scan.files);

  // 3. Duplicates: exact files, feed-record overlaps, nested scoping.
  const exactFileDuplicates = findExactFileDuplicates(parsed);
  const feedMaps = new Map<string, Record<string, unknown>>();
  for (const [path, value] of parsed) {
    // Provenance snapshots are excluded: file-level exact matching already
    // captures their relationship, and record-level pairs against them would
    // flood the report with known-mirror noise.
    if (path.startsWith("_source/")) continue;
    if (isFeedMap(value)) {
      feedMaps.set(path, value as Record<string, unknown>);
    }
  }
  // The shared general catalog nests its table under `feedStuff`.
  const general = parsed.get("_shared/general-feeds.json") as
    | Record<string, unknown>
    | undefined;
  if (
    general &&
    typeof general["feedStuff"] === "object" &&
    general["feedStuff"] !== null &&
    isFeedMap(general["feedStuff"])
  ) {
    feedMaps.set(
      "_shared/general-feeds.json#feedStuff",
      general["feedStuff"] as Record<string, unknown>,
    );
  }
  const recordOverlaps = findRecordOverlaps(feedMaps);
  const nested = findNestedDuplication(parsed);

  // 4. Classification, relationships, cleanup.
  const repoRoot = resolve(input, "..");
  const { classifications, relationships } = await classifyAll({
    repoRoot,
    files: scan.files,
    parsed,
  });
  const cleanup = findCleanupIssues(scan.files, parsed);
  const provenance = compareProvenance(parsed);
  const provenanceGaps = findProvenanceGaps(
    scan.files.map((f) => f.path),
    parsed,
  );

  // 5. Plan + in-memory reports.
  const transformationMap = planTransformations(
    classifications,
    cleanup,
    recordOverlaps,
    nested,
  );
  const uniform = planUniformCategories(classifications, parsed);
  transformationMap.copies = uniform.copies;
  transformationMap.placeholders = uniform.placeholders;
  const report = buildReportJson({
    files: scan.files,
    classifications,
    relationships,
    exactFileDuplicates,
    recordOverlaps,
    nested,
    cleanup,
    provenance,
    provenanceGaps,
    transformationMap,
  });

  // 6. Preview (replace previous output, never touch input).
  // Preserve a consolidated units catalog: cli-units.ts owns
  // shared/units.json once consolidated, and a blind mirror would destroy it.
  let preservedCatalog: string | null = null;
  try {
    const existing = await readFile(
      join(output, "shared", "units.json"),
      "utf-8",
    );
    const { isCatalogForm } = await import("./units-consolidate");
    if (isCatalogForm(JSON.parse(existing))) {
      preservedCatalog = existing;
    }
  } catch {
    preservedCatalog = null;
  }
  await rm(output, { recursive: true, force: true });
  for (const entry of [
    ...transformationMap.unchanged,
    ...transformationMap.sharedData,
  ]) {
    const dest = previewDestination(entry);
    if (!dest) continue;
    // entry.source is `data/<rel>`; input IS that data dir.
    await copyBytes(
      join(input, entry.source.slice("data/".length)),
      join(output, dest),
    );
  }
  // 6b. Uniform species categories: preview-only copies + placeholders.
  for (const entry of [...uniform.copies, ...uniform.placeholders]) {
    const dest = previewDestination(entry);
    if (!dest) continue;
    await writeTextFile(
      join(output, dest),
      materializeUniformEntry(entry, parsed),
    );
  }
  if (preservedCatalog !== null) {
    await writeTextFile(join(output, "shared", "units.json"), preservedCatalog);
    const mirror = transformationMap.sharedData.find(
      (e) => e.destination === "data/shared/units.json",
    );
    if (mirror) {
      mirror.reason =
        "consolidated units catalog preserved across regeneration (owned by data:units) — preview bytes intentionally differ from the source mirror";
    }
  }
  const previewTree = await treeOfPreview(output);
  const currentTree = scan.files.map((f) => f.path).join("\n");
  await writeTextFile(
    join(output, "transformation-map.json"),
    `${JSON.stringify(transformationMap, null, 2)}\n`,
  );
  await writeTextFile(
    join(output, "report.json"),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  await writeTextFile(
    join(output, "report.md"),
    buildReportMarkdown(report, currentTree, previewTree),
  );
  await writeTextFile(join(output, "README.md"), PREVIEW_README);

  return { report, previewDir: output };
}

async function treeOfPreview(output: string): Promise<string> {
  const out: string[] = [];
  async function walk(dir: string, prefix: string): Promise<void> {
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of [...entries].sort((a, b) =>
      a.name < b.name ? -1 : 1,
    )) {
      if (
        entry.name === "report.json" ||
        entry.name === "report.md" ||
        entry.name === "README.md" ||
        entry.name === "transformation-map.json"
      ) {
        continue;
      }
      out.push(`${prefix}${entry.name}`);
      if (entry.isDirectory()) {
        await walk(join(dir, entry.name), `${prefix}${entry.name}/`);
      }
    }
  }
  await walk(output, "");
  return out.join("\n");
}
