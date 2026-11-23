import { REPO_ROOT } from "./paths";
import {
  consolidateUnits,
  discoverUnitOccurrences,
  existingContentAsOccurrences,
  isCatalogForm,
  loadExistingCatalog,
  verifyCatalog,
  writeCatalog,
} from "./units-consolidate";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

const PREVIEW_DIR = join(REPO_ROOT, "data");
const OUTPUT_REL = "shared/units.json";

try {
  // Only data/ is read. Generated packages/ output is never consulted by this task.
  const { filesScanned, occurrences, warnings } = await discoverUnitOccurrences(
    PREVIEW_DIR,
    OUTPUT_REL,
  );
  const { carried, rawParsed, exists } = await loadExistingCatalog(
    PREVIEW_DIR,
    OUTPUT_REL,
  );

  if (exists && !isCatalogForm(rawParsed)) {
    // A non-catalog shared/units.json in an organized preview (no
    // proposed/ dir) is the cleaned registry owned by data:units-cleanup —
    // re-consolidating it would silently destroy that work. Refuse.
    const top = await readdir(PREVIEW_DIR, { withFileTypes: true });
    const forensicEra = top.some(
      (e) => e.isDirectory() && e.name === "proposed",
    );
    if (!forensicEra) {
      throw new Error(
        "shared/units.json is not a consolidation catalog — it looks like the cleaned registry owned by data:units-cleanup. Refusing to overwrite it (re-running the old consolidation here would destroy the cleanup).",
      );
    }
  }

  const extra: typeof occurrences = [];
  if (exists && !isCatalogForm(rawParsed)) {
    extra.push(...existingContentAsOccurrences(rawParsed, OUTPUT_REL));
  }

  const defs = consolidateUnits([...occurrences, ...extra], carried);
  const errors = verifyCatalog(defs, [...occurrences, ...extra], carried);
  if (errors.length > 0) {
    console.error("units consolidation failed validation:");
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  for (const w of warnings) console.error(`warning: ${w}`);

  await writeCatalog(PREVIEW_DIR, defs, OUTPUT_REL);

  const totalInputs = occurrences.length + extra.length + carried.length;
  const byKey = new Map<string, number>();
  for (const d of defs) byKey.set(d.key, (byKey.get(d.key) ?? 0) + 1);
  let conflicted = 0;
  for (const [, n] of byKey) if (n > 1) conflicted += n;

  console.log(`Input JSON files scanned: ${filesScanned}`);
  console.log(
    `Unit occurrences discovered: ${occurrences.length + extra.length}`,
  );
  console.log(`Carried definitions from existing catalog: ${carried.length}`);
  console.log(`Unique exact definitions: ${defs.length}`);
  console.log(`Definitions with conflicts/differences: ${conflicted}`);
  console.log(`Exact duplicates consolidated: ${totalInputs - defs.length}`);
  console.log(`Conflicting definitions preserved: ${conflicted}`);
  console.log(`\nOutput:\ndata/shared/units.json`);
  if (warnings.length > 0) {
    console.log(
      `\nUnclassifiable input: ${warnings.length} file(s) — see warnings above`,
    );
  } else {
    console.log(`\nUnclassifiable input: none`);
  }
  if (warnings.length > 0) process.exit(1);
} catch (err) {
  console.error(`units consolidation failed: ${(err as Error).message}`);
  process.exit(1);
}
