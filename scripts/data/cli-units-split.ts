import { REPO_ROOT } from "./paths";
import { OWNERSHIP_DOC, splitSpeciesUnits } from "./units-split";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const PREVIEW_DIR = join(REPO_ROOT, "data");

try {
  // Preview-local only. data/ is never resolved by this task.
  const result = await splitSpeciesUnits(PREVIEW_DIR);
  await writeFile(
    join(PREVIEW_DIR, "UNITS-OWNERSHIP.md"),
    `${OWNERSHIP_DOC}\n`,
  );
  console.log(
    `Species unit files: ${result.species.length} (${result.species.join(", ")})`,
  );
  for (const m of result.moved) {
    console.log(`  ${m.destFile} ($.${m.destKey})`);
  }
  if (result.renamed.length > 0) {
    console.log(`Renamed to <species>-unit.json: ${result.renamed.join(", ")}`);
  }
  console.log(
    `Empty species files: ${result.emptySpecies.join(", ") || "none"}`,
  );
  console.log(`\nOwnership model documented in data/UNITS-OWNERSHIP.md`);
  console.log(`Provenance appended to data/transformation-map.json`);
} catch (err) {
  console.error(`units ownership split failed: ${(err as Error).message}`);
  process.exit(1);
}
