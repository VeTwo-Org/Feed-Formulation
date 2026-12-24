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
