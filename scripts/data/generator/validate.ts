import { canonicalize } from "./canonical.js";
import { assertValidExportName, assertValidPackageName } from "./discover.js";
import type { SpeciesContext, ValidationIssue } from "./types.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Structural validation before any artifact is written. Collects every
 * issue, then throws once — generation never proceeds on invalid input
 * and never repairs source data.
 */
/**
 * Extract the set of selectable canonical status IDs from a species'
 * requirements.json, per its structure. Beef has no explicit status IDs
 * (heifer/steer are grouping categories; numeric indices are array entries
 * differentiated by daily_gain) and Poultry is empty `{}` — both yield an empty
 * set. This extractor is the single source of truth for displayNames coverage
 * and scope; it must agree with the Task 01 mapping.
 */
function extractStatusIds(
  speciesId: string,
  requirements: unknown,
): Set<string> | null {
  const ids = new Set<string>();
  const isRec = (v: unknown): v is Record<string, unknown> =>
    v !== null && typeof v === "object" && !Array.isArray(v);
  const keys = (v: unknown): string[] => (isRec(v) ? Object.keys(v) : []);

  switch (speciesId) {
    case "horse": {
      // { weight: { statusId: nutrients } }
      if (!isRec(requirements)) return null;
      for (const statuses of Object.values(requirements)) {
        if (!isRec(statuses)) return null;
        for (const id of keys(statuses)) ids.add(id);
      }
      return ids;
    }
    case "rabbit": {
      // { statusId: nutrients } — top-level keys are the statuses.
      if (!isRec(requirements)) return null;
      for (const id of keys(requirements)) ids.add(id);
      return ids;
    }
    case "dairy": {
      // { statusId: { weight: nutrients } } — top-level keys are the statuses.
      if (!isRec(requirements)) return null;
      for (const id of keys(requirements)) ids.add(id);
      return ids;
    }
    case "goat": {
      // { goat_requirements: { statusId: {weight} }, additional_requirements: { statusId: modifiers } }
      if (!isRec(requirements)) return null;
      const maint = requirements["goat_requirements"];
      const addl = requirements["additional_requirements"];
      if (!isRec(maint) || !isRec(addl)) return null;
      for (const id of keys(maint)) ids.add(id);
      for (const id of keys(addl)) ids.add(id);
      return ids;
    }
    case "sheep": {
      // { requirements: { statusId: {weight} }, concentrationsPercent: {...} }
      // concentrationsPercent is a duplicate view, not additional statuses.
      if (!isRec(requirements)) return null;
      const reqs = requirements["requirements"];
      if (!isRec(reqs)) return null;
      for (const id of keys(reqs)) ids.add(id);
      return ids;
    }
    case "beef": {
      // No explicit status IDs — grouping categories + numeric array entries.
      return ids;
    }
    case "poultry": {
      // Empty {}.
      return ids;
    }
    default:
      return null;
  }
}

/**
 * Validates the per-species displayNames metadata dataset: well-formed map,
 * exact coverage of every selectable status, and no non-status keys. Runs on
 * the canonical source before generation. IDs are validated independently of
 * display names (key set equality), so a missing or extra entry is a hard
 * failure rather than a silent gap.
 */
function validateDisplayNamesCoverage(
  speciesId: string,
  datasets: readonly {
    definition: { exportName: string; file: string };
    data: unknown;
  }[],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const requirements = datasets.find(
    (d) => d.definition.exportName === "requirements",
  );
  const displayNames = datasets.find(
    (d) => d.definition.exportName === "displayNames",
  );
  if (!displayNames) return issues; // no displayNames dataset — nothing to check here

  const dnFile = displayNames.definition.file;
  if (!isRecord(displayNames.data)) {
    issues.push({
      species: speciesId,
      file: dnFile,
      reason: "displayNames must be a JSON object",
    });
    return issues;
  }

  // Well-formedness: every value a non-empty trimmed string; no case-insensitive dup keys.
  const lowered = new Map<string, string>();
  for (const [id, label] of Object.entries(displayNames.data)) {
    if (typeof label !== "string" || label.trim().length === 0) {
      issues.push({
        species: speciesId,
        file: dnFile,
        reason: `status ${JSON.stringify(id)} must have a non-empty displayName string`,
      });
      continue;
    }
    if (label !== label.trim()) {
      issues.push({
        species: speciesId,
        file: dnFile,
        reason: `status ${JSON.stringify(id)} displayName has leading or trailing whitespace`,
      });
    }
    const low = id.toLowerCase();
    const prev = lowered.get(low);
    if (prev !== undefined && prev !== id) {
      issues.push({
        species: speciesId,
        file: dnFile,
        reason: `case-insensitive duplicate status id: ${JSON.stringify(prev)} vs ${JSON.stringify(id)}`,
      });
    } else {
      lowered.set(low, id);
    }
  }

  if (!requirements) {
    // No requirements dataset — can't verify coverage; skip coverage but the map above still applies.
    return issues;
  }
  const expected = extractStatusIds(speciesId, requirements.data);
  if (expected === null) {
    issues.push({
      species: speciesId,
      file: requirements.definition.file,
      reason: `could not extract status ids for ${speciesId}; refusing to guess coverage`,
    });
    return issues;
  }

  const actual = new Set(Object.keys(displayNames.data));
  const missing = [...expected].filter((id) => !actual.has(id));
  const extra = [...actual].filter((id) => !expected.has(id));
  if (missing.length > 0) {
    issues.push({
      species: speciesId,
      file: dnFile,
      reason: `missing displayName for ${missing.length} status id(s): ${missing.map((m) => JSON.stringify(m)).join(", ")}`,
    });
  }
  if (extra.length > 0) {
    issues.push({
      species: speciesId,
      file: dnFile,
      reason: `displayName for non-status key(s) (internal calc key/grouping/view): ${extra.map((m) => JSON.stringify(m)).join(", ")}`,
    });
  }
  return issues;
}

export function validateSpecies(context: SpeciesContext): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const { definition: def, meta, datasets } = context;
  const fail = (file: string, reason: string) =>
    issues.push({ species: def.id, file, reason });

  if (typeof meta["id"] !== "string" || meta["id"] !== def.id) {
    fail(
      "meta.json",
      `meta.id must equal the species id ${JSON.stringify(def.id)}`,
    );
  }
  if (typeof meta["name"] !== "string" || meta["name"].length === 0) {
    fail("meta.json", "meta.name must be a non-empty string");
  }
  if (
    typeof meta["dataVersion"] !== "string" ||
    meta["dataVersion"].length === 0
  ) {
    fail("meta.json", "meta.dataVersion must be a non-empty string");
  }
  try {
    assertValidPackageName(def.packageName);
  } catch (err) {
    fail("meta.json", (err as Error).message);
  }

  const seenExports = new Set<string>();
  for (const dataset of datasets) {
    try {
      assertValidExportName(
        def.id,
        dataset.definition.file,
        dataset.definition.exportName,
      );
    } catch (err) {
      fail(dataset.definition.file, (err as Error).message);
    }
    if (seenExports.has(dataset.definition.exportName)) {
      fail(
        dataset.definition.file,
        `duplicate export name ${JSON.stringify(dataset.definition.exportName)} within ${def.id}`,
      );
    }
    seenExports.add(dataset.definition.exportName);
    if (!isRecord(dataset.data) && !Array.isArray(dataset.data)) {
      fail(
        dataset.definition.file,
        `dataset must be a JSON object or array, found ${Array.isArray(dataset.data) ? "array" : typeof dataset.data}`,
      );
    }
  }

  // Feeds-like datasets must map ids to objects; duplicate ids that differ
  // only by case are ambiguous identifiers and fail fast.
  for (const dataset of datasets) {
    if (!isRecord(dataset.data)) continue;
    const lowered = new Map<string, string>();
    for (const key of Object.keys(dataset.data)) {
      const low = key.toLowerCase();
      const prev = lowered.get(low);
      if (prev !== undefined && prev !== key) {
        fail(
          dataset.definition.file,
          `case-insensitive duplicate feed id: ${JSON.stringify(prev)} vs ${JSON.stringify(key)}`,
        );
      } else {
        lowered.set(low, key);
      }
    }
    if (
      dataset.definition.exportName === "feeds" ||
      dataset.definition.exportName === "feedConstraints"
    ) {
      for (const [key, value] of Object.entries(dataset.data)) {
        if (!isRecord(value)) {
          fail(
            dataset.definition.file,
            `feed entry ${JSON.stringify(key)} must be an object`,
          );
        }
      }
    }
    if (dataset.definition.exportName === "feeds") {
      for (const [key, value] of Object.entries(dataset.data)) {
        if (!isRecord(value)) continue;
        const dn = (value as Record<string, unknown>)["displayName"];
        if (typeof dn !== "string" || dn.trim().length === 0) {
          fail(
            dataset.definition.file,
            `feed entry ${JSON.stringify(key)} must have a non-empty displayName string`,
          );
        } else if (dn !== dn.trim()) {
          fail(
            dataset.definition.file,
            `feed entry ${JSON.stringify(key)} displayName has leading or trailing whitespace`,
          );
        }
      }
    }
  }
  issues.push(...validateDisplayNamesCoverage(def.id, datasets));
  return issues;
}

/**
 * Cross-checks feed-constraint keys against every known feed id (species
 * feeds plus the shared catalog). Unknown ids fail — constraints must
 * reference real feeds.
 */
export function validateConstraintReferences(
  speciesId: string,
  constraints: unknown,
  knownFeedIds: ReadonlySet<string>,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!isRecord(constraints)) return issues;
  for (const key of Object.keys(constraints)) {
    if (!knownFeedIds.has(key)) {
      issues.push({
        species: speciesId,
        file: "feed-constraints.json",
        reason: `constraint references unknown feed id ${JSON.stringify(key)} (not in species feeds nor shared catalog)`,
      });
    }
  }
  return issues;
}

/**
 * Source-mode guard. Synthetic fixtures must never reach production
 * outputs, and production data must never be passed off as a fixture.
 * The marker is a `"mock": true` flag in each species' meta.json:
 * - production (default) rejects any flagged source;
 * - mock requires every loaded source to be flagged.
 */
export function validateSourceMode(
  mode: "production" | "mock",
  sources: readonly { speciesId: string; meta: Record<string, unknown> }[],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (mode === "production") {
    for (const source of sources) {
      if (source.meta["mock"] === true) {
        issues.push({
          species: source.speciesId,
          file: "meta.json",
          reason:
            "source is flagged as mock data (mock fixtures are test-only)",
        });
      }
    }
    return issues;
  }
  for (const source of sources) {
    if (source.meta["mock"] !== true) {
      issues.push({
        species: source.speciesId,
        file: "meta.json",
        reason:
          'mock generation requires every source to be flagged with "mock": true',
      });
    }
  }
  return issues;
}

/**
 * Shared/species overlap policy, applied explicitly:
 * - same feed id + byte-identical canonical value → fine, species copy wins;
 * - same feed id + different value → ERROR (ambiguous authority; a human
 *   must resolve which table owns the id).
 */
export function checkSharedConflict(
  speciesId: string,
  feedId: string,
  speciesValue: unknown,
  sharedValue: unknown,
): ValidationIssue | null {
  if (canonicalize(speciesValue) === canonicalize(sharedValue)) return null;
  return {
    species: speciesId,
    file: "feeds.json",
    reason:
      `conflicting definitions for feed id ${JSON.stringify(feedId)}: ` +
      `species table and shared catalog disagree — resolve manually, the generator will not choose`,
  };
}

export function throwIfIssues(issues: ValidationIssue[]): void {
  if (issues.length === 0) return;
  throw new Error(
    `validation failed with ${issues.length} issue(s):\n` +
      issues.map((i) => `  - [${i.species}] ${i.file}: ${i.reason}`).join("\n"),
  );
}
