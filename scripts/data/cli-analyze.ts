import { DATA_DIR, REPO_ROOT } from "./paths";
import { analyzeData } from "./forensics-analyze";
import { join } from "node:path";

const PREVIEW_DIR = join(REPO_ROOT, "data");

try {
  const { report } = await analyzeData(DATA_DIR, PREVIEW_DIR);
  const c = report.counts;
  console.log(`Source files scanned: ${report.inventory.length}`);
  console.log(
    `Datasets discovered: ${c.jsonFiles} (valid JSON: ${
      c.jsonFiles - c.invalidJson
    }, invalid: ${c.invalidJson}, zero-byte: ${c.zeroByte})`,
  );
  console.log(`Species detected: ${c.species}`);
  console.log(`Shared datasets detected: ${c.sharedDatasets}`);
  console.log(`\nExact duplicates: ${c.exactFileDuplicates}`);
  console.log(
    `Probable duplicates: ${
      report.recordOverlaps.filter((o) => o.verdict === "probable duplicate")
        .length
    }`,
  );
  console.log(`Potential conflicts: ${c.cleanupFindings}`);
  console.log(
    `Provenance divergences vs _source snapshots: ${c.provenanceDiverged} (gaps: ${c.provenanceGaps})`,
  );
  console.log(
    `Uniform categories: ${c.uniformCopies} shared-catalog copies, ${c.uniformPlaceholders} empty placeholders (preview only)`,
  );
  console.log(`Ambiguous transformations: ${c.ambiguousTransformations}`);
  console.log(`\nPreview generated:\ndata/`);
  console.log(`\nSource data modified: NO`);
} catch (err) {
  console.error(`forensics analysis failed: ${(err as Error).message}`);
  process.exit(1);
}
