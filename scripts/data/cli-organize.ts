import { REPO_ROOT } from "./paths";
import { buildNamingReport, organizePreview } from "./organize";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const PREVIEW_DIR = join(REPO_ROOT, "data");

try {
  const result = await organizePreview(PREVIEW_DIR);

  let naming =
    "# Naming Inconsistencies — Review List\n\n> Forensic report unavailable.\n";
  let conflictsPreserved = "see data/naming-report.md";
  try {
    const forensic = JSON.parse(
      await readFile(join(PREVIEW_DIR, "report.json"), "utf-8"),
    ) as { recordOverlaps?: unknown[] };
    naming = buildNamingReport(forensic as never);
    conflictsPreserved = String(forensic.recordOverlaps?.length ?? 0);
  } catch {
    console.error(
      "warning: data/report.json unreadable — naming report will be minimal",
    );
  }
  await writeFile(join(PREVIEW_DIR, "naming-report.md"), naming);

  const counts = new Map<string, number>();
  for (const t of result.map.transformations) {
    counts.set(t.type, (counts.get(t.type) ?? 0) + 1);
  }
  console.log(
    `Species discovered: ${result.species.length} (${result.species.join(", ")})`,
  );
  console.log(`Shared datasets: ${result.shared.join(", ")}`);
  console.log(`Species-specific datasets: ${result.speciesFiles} files`);
  console.log(`Datasets split by concept: ${result.splitSources} source files`);
  console.log(
    `Datasets consolidated: ${counts.get("consolidated") ?? 0} removals covered by the catalog`,
  );
  console.log(
    `Conflicting datasets preserved: ${conflictsPreserved} (unmerged feed overlaps)`,
  );
  console.log(`Potential naming issues: see data/naming-report.md`);
  console.log(
    `Decisions remaining: ${result.map.review.length} (see transformation-map.json → review)`,
  );
  console.log(
    `Unclassifiable: none (strict mode — unknown content aborts instead of guessing)`,
  );
  console.log(`Files removed as obsolete: ${result.removedInputs.length}`);
  console.log(
    `Files retained for review: none (open questions live in transformation-map.json → review)`,
  );
  console.log(`\nFinal layout:\n${result.tree}`);
} catch (err) {
  console.error(`data organization failed: ${(err as Error).message}`);
  process.exit(1);
}
