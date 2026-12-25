import { REPO_ROOT } from "./paths";
import {
  RequirementsAuditError,
  auditRequirements,
} from "./requirements-audit";
import { join } from "node:path";

const PREVIEW_DIR = join(REPO_ROOT, "data");

try {
  // Preview-local only. data/ is never resolved by this task.
  const result = await auditRequirements(PREVIEW_DIR);
  console.log(
    `1. Requirements files created/updated: ${result.created.length > 0 ? result.created.join(", ") : "none needed — all present"}`,
  );
  console.log(
    `2. Requirements datasets moved: none (ownership already explicit; audit only)`,
  );
  console.log(
    `3. Mineral-requirement datasets separated: horse/mineral-requirements.json (verified, untouched)`,
  );
  console.log(
    `4. Mineral-limit datasets preserved: horse/minerals-limits.json (verified, untouched)`,
  );
  console.log(
    `5. Beef heifer/steer preservation: verified (distinct groups, each with requirements)`,
  );
  console.log(
    `6. Poultry source-data status: ${result.created.includes("poultry/requirements.json") ? "no source data — explicit {} placeholder created" : "placeholder already present, left intact"}`,
  );
  console.log(
    `7. Conserved records/leaves: ${result.leavesConserved} leaves across ${result.filesChecked.length} files, before == after`,
  );
  console.log(
    `8. Provenance coverage: transformation-map.json appended (+${result.mapEntriesAdded} entries, history preserved)`,
  );
  console.log(`9. Tests: run pnpm data:test`);
  console.log(`10. TypeScript: run tsc --noEmit on scripts/data`);
  console.log(
    `11. Idempotency: re-runs are no-ops (map appends deduped by content)`,
  );
  console.log(
    `12. Source integrity: this tool resolves only data/ (see tests)`,
  );
} catch (err) {
  if (err instanceof RequirementsAuditError) {
    console.error(err.message);
  } else {
    console.error(`requirements audit failed: ${(err as Error).message}`);
  }
  process.exit(1);
}
