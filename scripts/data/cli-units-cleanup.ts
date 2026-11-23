import { REPO_ROOT } from "./paths";
import { cleanupUnits } from "./units-cleanup";
import { join } from "node:path";

const PREVIEW_DIR = join(REPO_ROOT, "data");

try {
  // Preview-local only. data/ is never resolved by this task.
  const result = await cleanupUnits(PREVIEW_DIR);
  console.log(
    `Shared registry: shared/units.json (${result.keptSections.join(", ")})`,
  );
  for (const m of result.moved) {
    const who = m.defId ? m.defId : "plan-conformance upgrade";
    console.log(`  ${who} → ${m.destFile} ($.${m.destKey})`);
  }
  console.log(`Dropped as redundant: ${result.dropped.join(", ") || "none"}`);
  console.log(
    `Feed domain: ${result.feedUnitsFile} (feedUnits, generalFeedsUnits)`,
  );
  console.log(`\nProvenance appended to data/transformation-map.json`);
} catch (err) {
  console.error(`units cleanup failed: ${(err as Error).message}`);
  process.exit(1);
}
