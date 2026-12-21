import { z } from "zod/v4";

/**
 * Contracts for the human-maintained source data under `data/`.
 *
 * These schemas are intentionally faithful to the migrated legacy datasets:
 * they pin down shape, identifier rules and value sanity WITHOUT redesigning
 * the scientific content. They are reused by validation, generation and tests.
 */

export const SpeciesIdSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "species id must be lowercase kebab-case (e.g. `horse`)",
  );

export const DataVersionSchema = z
  .string()
  .regex(/^\d+\.\d+\.\d+$/, "data version must be semver (e.g. `1.0.0`)");

export const SpeciesMetadataSchema = z.looseObject({
  /** Stable machine identifier. Must equal the directory name. */
  id: SpeciesIdSchema,
  /** Human-readable display name. */
  name: z.string().min(1, "name must not be empty"),
  /** Shape/contract revision. Bump when the dataset structure changes. */
  schemaVersion: z
    .number()
    .int("schemaVersion must be an integer")
    .min(1, "schemaVersion must be >= 1"),
  /** Dataset content revision. Bump on any scientific data change. */
  dataVersion: DataVersionSchema,
  /**
   * Dataset names (without `.json`) that must exist for this species.
   * These must match the generator contract's required source datasets;
   * `validate.ts` enforces that consistency. Everything else under
   * `data/<species>/*.json` must still be a declared source dataset.
   */
  requiredDatasets: z.array(z.string().min(1)).optional(),
});

export type SpeciesMetadata = z.infer<typeof SpeciesMetadataSchema>;

/**
 * Stable identifier for a single feed entry.
 *
 * Map keys ARE the canonical IDs (core references feeds by these names,
 * e.g. `Barley_straw`), so renames are breaking changes.
 */
export const FeedIdSchema = z
  .string()
  .min(1, "feed id must not be empty")
  .regex(
    /^[A-Za-z0-9_+\-.]+$/,
    "feed id may only contain letters, digits and `_ + - .`",
  );

/** Known nutrient fields: when present they must be finite, non-negative numbers. */
const NUTRIENT_FIELDS = [
  "dm",
  "de",
  "me",
  "cp",
  "lys",
  "ee",
  "cf",
  "ca",
  "p",
] as const;

const FeedTypeSchema = z.union([
  z.string().min(1),
  z.array(z.string().min(1)).min(1),
]);

export const FeedEntrySchema = z
  .looseObject({ type: FeedTypeSchema })
  .superRefine((entry, ctx) => {
    for (const field of NUTRIENT_FIELDS) {
      const value: unknown = (entry as Record<string, unknown>)[field];
      if (value === undefined || value === null) continue;
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
        ctx.addIssue({
          code: "custom",
          message: `nutrient field \`${field}\` must be a finite number >= 0`,
        });
      }
    }
  });

/**
 * A feed composition table: `{ [feedId]: feedEntry }`.
 * An explicitly empty object (`{}`) is valid and means "no data yet".
 */
export const FeedDatasetSchema = z.record(FeedIdSchema, FeedEntrySchema);

/**
 * Requirement tables differ per species (dairy, goat, sheep, … each have
 * their own legacy shape), so the contract is deliberately structural:
 * a JSON object. Species-specific semantics are preserved, not redesigned.
 */
export const RequirementsDatasetSchema = z.record(z.string(), z.unknown());

/**
 * Feed constraints: a feed-id -> constraint-entry map. Entries are objects
 * (they may be empty) and may carry solver/warning/recommendation/limits
 * fields; their shape is intentionally structural because horse constraints
 * add nested limit objects while many species use empty entries.
 */
export const FeedConstraintsDatasetSchema = z.record(
  z.string(),
  z.record(z.string(), z.unknown()),
);

/**
 * Mineral requirements: condition -> mineral object. The mineral keys and
 * units vary by species/units file, so this stays structural.
 */
export const MineralRequirementsDatasetSchema = z.record(
  z.string(),
  z.unknown(),
);

/**
 * Any remaining source dataset (units, consumption, dry-matter basis,
 * milk production, lactation, dry-matter intake) must be a JSON object or
 * array. Shape is species/file-specific and validated by the generator.
 */
export const GenericDatasetSchema = z.union([
  z.record(z.string(), z.unknown()),
  z.array(z.unknown()),
]);

const MineralLimitSchema = z
  .looseObject({
    unit: z.string().min(1, "mineral unit must not be empty"),
    min: z.number(),
    max: z.number(),
    tolerancePercent: z.number().min(0, "tolerancePercent must be >= 0"),
  })
  .refine((limit) => limit.min <= limit.max, {
    message: "mineral `min` must be <= `max`",
  });

export const MineralLimitsDatasetSchema = z.looseObject({
  calcium: MineralLimitSchema,
  phosphorus: MineralLimitSchema,
});

/**
 * Genuinely species-independent data (`data/shared/`).
 * Unit tables must contain only string leaves; other shared datasets must
 * be non-trivial JSON objects.
 */
export function validateSharedDataset(
  fileName: string,
  data: unknown,
): string | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return "shared dataset must be a JSON object";
  }
  if (Object.keys(data).length === 0) {
    return "shared dataset must not be an empty object";
  }
  if (/(^|-)units\.json$/.test(fileName)) {
    const bad = findNonStringLeaf(data, "$");
    if (bad) return `unit table leaf at \`${bad}\` must be a string`;
  }
  return null;
}

function findNonStringLeaf(value: unknown, path: string): string | null {
  if (typeof value === "string") return null;
  if (typeof value !== "object" || value === null) return path;
  for (const [key, child] of Object.entries(value)) {
    const hit = findNonStringLeaf(child, `${path}.${key}`);
    if (hit) return hit;
  }
  return null;
}
