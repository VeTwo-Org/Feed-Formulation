import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { FileInventory } from "./forensics-scan";
import type {
  Classification,
  CleanupFinding,
  Relationship,
} from "./forensics-classify";
import type {
  ExactFileDuplicate,
  NestedDuplication,
  RecordOverlap,
} from "./forensics-duplicates";
import type { TransformationMap } from "./forensics-plan";
import type { ProvenanceEntry } from "./forensics-provenance";

export interface ReportJson {
  generatedBy: string;
  scope: string;
  counts: {
    files: number;
    jsonFiles: number;
    invalidJson: number;
    zeroByte: number;
    emptyJson: number;
    species: number;
    sharedDatasets: number;
    exactFileDuplicates: number;
    recordOverlaps: number;
    cleanupFindings: number;
    provenanceDiverged: number;
    provenanceGaps: number;
    uniformCopies: number;
    uniformPlaceholders: number;
    ambiguousTransformations: number;
  };
  inventory: FileInventory[];
  classifications: Classification[];
  relationships: Relationship[];
  exactFileDuplicates: ExactFileDuplicate[];
  recordOverlaps: RecordOverlap[];
  nestedDuplication: NestedDuplication[];
  cleanup: CleanupFinding[];
  provenance: ProvenanceEntry[];
  provenanceGaps: string[];
  transformationMap: TransformationMap;
}

export function buildReportJson(args: {
  files: FileInventory[];
  classifications: Classification[];
  relationships: Relationship[];
  exactFileDuplicates: ExactFileDuplicate[];
  recordOverlaps: RecordOverlap[];
  nested: NestedDuplication[];
  cleanup: CleanupFinding[];
  provenance: ProvenanceEntry[];
  provenanceGaps: string[];
  transformationMap: TransformationMap;
}): ReportJson {
  const { files } = args;
  const jsonFiles = files.filter((f) => f.json);
  const species = new Set(
    args.classifications
      .filter((c) => c.ownership === "species-specific" && c.species)
      .map((c) => c.species as string),
  );
  return {
    generatedBy: "forensics-analyze",
    scope: "data/",
    counts: {
      files: files.length,
      jsonFiles: jsonFiles.length,
      invalidJson: files.filter((f) => f.json && !f.jsonValid).length,
      zeroByte: files.filter((f) => f.zeroByte).length,
      emptyJson: files.filter((f) => f.json && f.jsonValid && f.empty).length,
      species: species.size,
      sharedDatasets: args.classifications.filter((c) =>
        ["shared", "partially-shared"].includes(c.ownership),
      ).length,
      exactFileDuplicates: args.exactFileDuplicates.length,
      recordOverlaps: args.recordOverlaps.length,
      cleanupFindings: args.cleanup.length,
      uniformCopies: args.transformationMap.copies.length,
      uniformPlaceholders: args.transformationMap.placeholders.length,
      provenanceDiverged: args.provenance.filter((p) =>
        ["diverged", "restructured"].includes(p.status),
      ).length,
      provenanceGaps: args.provenanceGaps.length,
      ambiguousTransformations: args.transformationMap.reviewRequired.length,
    },
    inventory: files,
    classifications: args.classifications,
    relationships: args.relationships,
    exactFileDuplicates: args.exactFileDuplicates,
    recordOverlaps: args.recordOverlaps,
    nestedDuplication: args.nested,
    cleanup: args.cleanup,
    provenance: args.provenance,
    provenanceGaps: args.provenanceGaps,
    transformationMap: args.transformationMap,
  };
}

const mdTable = (rows: string[][]): string =>
  rows.map((r) => `| ${r.join(" | ")} |`).join("\n");

export function buildReportMarkdown(
  report: ReportJson,
  currentTree: string,
  proposedTree: string,
): string {
  const c = report.counts;
  const inv = report.inventory
    .filter((f) => f.json)
    .map((f) => [
      `\`${f.path}\``,
      f.jsonValid ? "valid" : `INVALID (${f.jsonError ?? "?"})`,
      f.topType,
      String(f.recordCount ?? "—"),
      f.empty ? "empty" : "—",
      `\`${f.shape.slice(0, 90)}\``,
    ]);
  const dupRows =
    report.recordOverlaps.length === 0
      ? "_none_"
      : mdTable([
          ["File A", "Key A", "File B", "Key B", "Verdict", "Evidence"],
          ...report.recordOverlaps.map((o) => [
            `\`${o.fileA}\``,
            `\`${o.keyA}\``,
            `\`${o.fileB}\``,
            `\`${o.keyB}\``,
            o.verdict,
            o.evidence.slice(0, 140),
          ]),
        ]);
  const reviewRows =
    report.transformationMap.reviewRequired.length === 0
      ? "_none — no ambiguities detected_"
      : report.transformationMap.reviewRequired
          .map(
            (r, i) =>
              `### R${i + 1}. ${r.topic}\n\n- Sources: ${r.sources.map((s) => `\`${s}\``).join(", ")}\n- Proposal: ${r.proposal}\n- Reason: ${r.reason}`,
          )
          .join("\n\n");
  const speciesSections = [
    ...new Set(report.classifications.map((x) => x.species).filter(Boolean)),
  ]
    .sort()
    .map((s) => {
      const owned = report.classifications.filter((x) => x.species === s);
      return `### ${s}\n\n${owned.map((o) => `- \`${o.path}\` — ${o.reasons.join("; ")}`).join("\n")}`;
    })
    .join("\n\n");

  return `# Static Data Forensics Report

> Generated analysis output. Source data under \`data/\` was not modified.
> See \`data/README.md\` and \`transformation-map.json\`.

## Summary

| Metric | Count |
| --- | --- |
| Source files scanned | ${c.files} |
| Datasets discovered (JSON) | ${c.jsonFiles} |
| Species detected | ${c.species} |
| Shared datasets detected | ${c.sharedDatasets} |
| Invalid JSON | ${c.invalidJson} |
| Zero-byte files | ${c.zeroByte} |
| Explicitly empty datasets | ${c.emptyJson} |
| Exact file duplicates | ${c.exactFileDuplicates} |
| Record overlaps | ${c.recordOverlaps} |
| Cleanup findings | ${c.cleanupFindings} |
| Provenance divergences/restructures | ${c.provenanceDiverged} |
| Provenance gaps (no legacy snapshot) | ${c.provenanceGaps} |
| Preview copies from shared catalog | ${c.uniformCopies} |
| Preview empty placeholders | ${c.uniformPlaceholders} |
| Ambiguous transformations | ${c.ambiguousTransformations} |

## 1. Current structure

\`\`\`
${currentTree}\`\`\`

## 2. Proposed structure

\`\`\`
${proposedTree}\`\`\`

The proposed tree mirrors the confirmed species-first organization.
Every file below maps 1:1 to a current source file (see transformation map);
no values were changed to produce the preview.

## 3. Dataset inventory

| Current Path | Valid | Type | Records | Empty | Shape |
| --- | --- | --- | --- | --- | --- |
${mdTable(inv)}

Ownership per file is recorded in \`report.json\` (\`classifications\`).

## 4. Duplicate findings

Exact file duplicates (formatting-insensitive):
${report.exactFileDuplicates.length === 0 ? "_none_" : report.exactFileDuplicates.map((d) => `- \`${d.files.join("\`, \`")}\``).join("\n")}

Nested scoping redundancies:
${report.nestedDuplication.length === 0 ? "_none_" : report.nestedDuplication.map((n) => `- \`${n.file}\` → \`${n.keyPath}\`: ${n.detail}`).join("\n")}

Record overlaps across feed catalogs:
${dupRows}

## 4b. Provenance divergence (\`_source/\` snapshots vs live files)

Legacy snapshots under \`data/_source/\` were compared field-by-field against
their live counterparts. Identical pairs prove the migration; divergences
are previous-phase transformations that must be acknowledged, not repeated.

| Legacy snapshot | Live counterpart | Status | Differences |
| --- | --- | --- | --- |
${report.provenance
  .map((p) =>
    [
      `\`${p.source}\``,
      `\`${p.counterpart}\``,
      p.status,
      [
        ...p.notes.map((n) => `note: ${n}`),
        ...p.diffs.slice(0, 12).map((d) => {
          const fmt = (v: unknown) =>
            v === undefined ? "—" : (JSON.stringify(v)?.slice(0, 120) ?? "?");
          return `${d.kind} \`${d.path}\`${d.kind === "changed" ? ` (${fmt(d.oldValue)} → ${fmt(d.newValue)})` : d.kind === "removed" ? ` (${fmt(d.oldValue)})` : ` (${fmt(d.newValue)})`}`;
        }),
        ...(p.diffs.length > 12 ? [`… +${p.diffs.length - 12} more`] : []),
      ].join("<br>") || "—",
    ].join(" | "),
  )
  .join("\n")}

Live files with no legacy snapshot (provenance gap — origin unverified):
${report.provenanceGaps.length === 0 ? "_none_" : report.provenanceGaps.map((f) => `- \`${f}\``).join("\n")}

## 4c. Preview-only uniform species categories

Every species folder in the preview carries the same file categories
(\`meta\`/\`feeds\`/\`requirements\`/\`minerals\`). Source data was NOT
changed to achieve this — gaps were filled inside the preview only:

Copies from the shared catalog (verbatim content, traceable to source):
${
  report.transformationMap.copies.length === 0
    ? "_none_"
    : mdTable([
        ["Species", "Dataset", "Shared source", "Records"],
        ...report.transformationMap.copies.map((e) => [
          `\`${e.species ?? "?"}\``,
          `\`${e.dataset ?? "?"}\``,
          `\`${e.source}\``,
          String(e.recordsAffected),
        ]),
      ])
}

Explicit empty placeholders (no shared source exists — no data invented):
${report.transformationMap.placeholders.length === 0 ? "_none_" : report.transformationMap.placeholders.map((e) => `- \`${e.destination}\`: ${e.reason}`).join("\n")}

## 5. Shared-data findings

${
  report.classifications
    .filter((x) => ["shared", "partially-shared"].includes(x.ownership))
    .map((x) => `- \`${x.path}\` (${x.ownership}): ${x.reasons.join("; ")}`)
    .join("\n") || "_none_"
}

Provenance snapshots (\`data/_source/\`, retained, not migrated):
${report.classifications
  .filter((x) => x.ownership === "provenance")
  .map((x) => `- \`${x.path}\``)
  .join("\n")}

Core consumption evidence:
${
  report.relationships
    .filter((r) => r.kind === "consumed-by-core")
    .map((r) => `- \`${r.from}\` ← ${r.detail}`)
    .join("\n") || "_none detected_"
}

## 6. Species-data findings

${speciesSections || "_none_"}

## 7. Cleanup findings

${report.cleanup.length === 0 ? "_none_" : report.cleanup.map((x) => `- \`${x.path}\` [${x.severity}] **${x.issue}**: ${x.detail}`).join("\n")}

No scientific value was judged here — structural observations only.

## 8. Requires human decision

${reviewRows}
`;
}

export const PREVIEW_README = `# data — READ THIS FIRST

This directory is **generated analysis output, NOT production data**.

- The real source of truth is \`data/\` and was **not modified** to produce this.
- \`proposed/\` mirrors the confirmed species-first organization so reviewers
  can inspect what the final layout would look like. Dataset bytes are
  verbatim copies of current sources.
- \`shared/\` mirrors datasets confirmed as shared by content analysis.
- Uniform categories: every species folder additionally carries
  \`meta\`/\`feeds\`/\`requirements\`/\`minerals\`. Missing \`feeds.json\`
  files are verbatim copies of the shared general catalog (\`feedStuff\`
  subtree); other gaps are explicit \`{}\` placeholders. All fills are
  preview-only, listed in \`transformation-map.json\` under \`copies\` /
  \`placeholders\`, and invent no data.
- \`transformation-map.json\` records every proposed transformation and — more
  importantly — every ambiguity in \`reviewRequired\`. Nothing destructive is
  proposed automatically.
- \`report.json\` is the full machine-readable forensic dump.
- \`report.md\` is the human-readable before/after report.

## Regenerating

\`pnpm data:analyze\`

The command wipes and recreates this directory (never touching \`data/\`)
and fails if output would resolve inside the input directory.

One exception: an already-consolidated \`shared/units.json\` (owned by
\`pnpm data:units\`) is preserved across regeneration instead of being
overwritten by the source mirror.

## Do NOT

- import this preview from application code,
- edit these files by hand (edit \`data/\` instead, after the migration
  phase is approved),
- mistake \`reviewRequired\` proposals for decisions — they await humans.
`;

export async function writeTextFile(
  path: string,
  content: string,
): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}

export async function copyBytes(from: string, to: string): Promise<void> {
  await mkdir(dirname(to), { recursive: true });
  await copyFile(from, to);
}
