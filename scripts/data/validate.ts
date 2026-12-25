import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { DATA_DIR, REPO_ROOT } from "./paths";
import type { DataIssue } from "./errors";
import { DataValidationError, formatIssue } from "./errors";
import { discoverSpecies } from "./discover";
import type { SpeciesEntry } from "./discover";
import {
  FeedConstraintsDatasetSchema,
  FeedDatasetSchema,
  GenericDatasetSchema,
  MineralLimitsDatasetSchema,
  MineralRequirementsDatasetSchema,
  RequirementsDatasetSchema,
  validateSharedDataset,
} from "./schema";
import { ALL_DEFINITIONS } from "./generator/species";
import type {
  DatasetDefinition,
  SpeciesDataDefinition,
} from "./generator/types";
import { findDuplicateTopLevelKeys } from "./duplicateKeys";

export interface ValidationResult {
  ok: boolean;
  issues: DataIssue[];
  /** Sorted species ids that passed discovery. */
  species: string[];
}

const definitionsById = new Map(ALL_DEFINITIONS.map((def) => [def.id, def]));

/** Source datasets (not derived outputs) declared by one generator adapter. */
function sourceDatasets(def: SpeciesDataDefinition): DatasetDefinition[] {
  return def.datasets.filter((dataset) => dataset.file !== "derived:feeds");
}

function requiredSourceDatasets(
  def: SpeciesDataDefinition,
): DatasetDefinition[] {
  return sourceDatasets(def).filter((dataset) => dataset.required);
}

function allowedSourceFiles(def: SpeciesDataDefinition): Set<string> {
  return new Set(sourceDatasets(def).map((dataset) => dataset.file));
}

function requiredSourceFiles(def: SpeciesDataDefinition): Set<string> {
  return new Set(requiredSourceDatasets(def).map((dataset) => dataset.file));
}

function requiredDatasetNames(def: SpeciesDataDefinition): Set<string> {
  return new Set(
    requiredSourceDatasets(def).map((dataset) =>
      dataset.file.replace(/\.json$/, ""),
    ),
  );
}

function datasetByFile(
  def: SpeciesDataDefinition,
): Map<string, DatasetDefinition> {
  return new Map(sourceDatasets(def).map((dataset) => [dataset.file, dataset]));
}

type DatasetSchema = {
  safeParse: (data: unknown) => {
    success: boolean;
    error?: { issues: { path: (string | number)[]; message: string }[] };
  };
};

const DATASET_SCHEMAS: Record<string, DatasetSchema> = {
  feeds: FeedDatasetSchema,
  feedConstraints: FeedConstraintsDatasetSchema,
  requirements: RequirementsDatasetSchema,
  mineralRequirements: MineralRequirementsDatasetSchema,
  mineralsLimits: MineralLimitsDatasetSchema,
};

const GENERIC_DATASET_SCHEMA: DatasetSchema = GenericDatasetSchema;

function schemaFor(exportName: string): DatasetSchema {
  return DATASET_SCHEMAS[exportName] ?? GENERIC_DATASET_SCHEMA;
}

/**
 * Validates the whole source-data tree against the generator's dataset
 * contract: discovery → meta → definition → required datasets → per-file
 * JSON/schema/ID checks → shared data. Returns every issue found.
 */
export async function validateDataRoot(
  dataDir: string = DATA_DIR,
): Promise<ValidationResult> {
  const issues: DataIssue[] = [];
  const { entries, issues: discoveryIssues } = await discoverSpecies(dataDir);
  issues.push(...discoveryIssues);

  const entryIds = new Set(entries.map((entry) => entry.id));
  for (const def of ALL_DEFINITIONS) {
    if (def.id === "shared") continue;
    if (!entryIds.has(def.id)) {
      issues.push({
        species: def.id,
        file: relative(REPO_ROOT, join(dataDir, def.id, "meta.json")),
        path: "",
        reason: `species \`${def.id}\` is defined in the generator contract but missing from data/`,
      });
    }
  }

  for (const entry of entries) {
    const def = definitionsById.get(entry.id);
    if (!def) {
      issues.push({
        species: entry.id,
        file: relative(REPO_ROOT, join(entry.dir, "meta.json")),
        path: "",
        reason: `species \`${entry.id}\` is not defined in the generator dataset contract`,
      });
      continue;
    }
    issues.push(...(await validateSpecies(entry, def)));
  }

  issues.push(...(await validateShared(dataDir)));

  return {
    ok: issues.length === 0,
    issues,
    species: entries.map((e) => e.id),
  };
}

async function validateSpecies(
  entry: SpeciesEntry,
  def: SpeciesDataDefinition,
): Promise<DataIssue[]> {
  const issues: DataIssue[] = [];
  const { id, dir } = entry;

  let files: string[];
  try {
    files = (await readdir(dir)).sort();
  } catch (err) {
    return [
      {
        species: id,
        file: relative(REPO_ROOT, dir),
        path: "",
        reason: `cannot read species directory: ${(err as Error).message}`,
      },
    ];
  }

  const allowed = allowedSourceFiles(def);
  const required = requiredSourceFiles(def);
  const byFile = datasetByFile(def);
  const expectedRequired = requiredDatasetNames(def);
  const declaredRequired = new Set(entry.meta.requiredDatasets ?? []);

  for (const file of files) {
    if (file === "meta.json" || file === ".gitkeep") continue;
    if (!file.endsWith(".json")) {
      issues.push({
        species: id,
        file: relative(REPO_ROOT, join(dir, file)),
        path: "",
        reason: "unexpected non-JSON file in species directory",
      });
      continue;
    }
    if (!allowed.has(file)) {
      issues.push({
        species: id,
        file: relative(REPO_ROOT, join(dir, file)),
        path: "",
        reason: `unsupported dataset \`${file}\` (expected one of: ${[...allowed].sort().join(", ")})`,
      });
    }
  }

  for (const file of required) {
    if (!files.includes(file)) {
      issues.push({
        species: id,
        file: relative(REPO_ROOT, join(dir, file)),
        path: "",
        reason: `required dataset \`${file}\` (generator contract) is missing`,
      });
    }
  }

  for (const name of expectedRequired) {
    if (!declaredRequired.has(name)) {
      issues.push({
        species: id,
        file: relative(REPO_ROOT, join(dir, "meta.json")),
        path: "requiredDatasets",
        reason: `meta.requiredDatasets must include \`${name}\` (generator contract requires it)`,
      });
    }
  }
  for (const name of declaredRequired) {
    if (!expectedRequired.has(name)) {
      issues.push({
        species: id,
        file: relative(REPO_ROOT, join(dir, "meta.json")),
        path: "requiredDatasets",
        reason: `meta.requiredDatasets names \`${name}\`, which is not required by the generator contract`,
      });
    }
  }

  for (const file of files) {
    if (
      !file.endsWith(".json") ||
      file === "meta.json" ||
      file === ".gitkeep"
    ) {
      continue;
    }
    if (!allowed.has(file)) continue;
    const definition = byFile.get(file);
    if (!definition) continue;
    const relFile = relative(REPO_ROOT, join(dir, file));
    let raw: string;
    try {
      raw = await readFile(join(dir, file), "utf-8");
    } catch (err) {
      issues.push({
        species: id,
        file: relFile,
        path: "",
        reason: `cannot read file: ${(err as Error).message}`,
      });
      continue;
    }
    issues.push(...validateJsonFile(id, relFile, raw, definition));
  }

  return issues;
}

function validateJsonFile(
  species: string,
  relFile: string,
  raw: string,
  dataset: DatasetDefinition,
): DataIssue[] {
  const issues: DataIssue[] = [];

  if (raw.trim().length === 0) {
    issues.push({
      species,
      file: relFile,
      path: "",
      reason:
        "file is empty (zero-byte files are never valid; use `{}` for intentionally empty datasets)",
    });
    return issues;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    issues.push({
      species,
      file: relFile,
      path: "",
      reason: `invalid JSON: ${(err as Error).message}`,
    });
    return issues;
  }

  for (const dup of findDuplicateTopLevelKeys(raw)) {
    issues.push({
      species,
      file: relFile,
      path: dup.key,
      reason: `duplicate id \`${dup.key}\` (lines ${dup.lines.join(", ")}) — JSON keeps only the last occurrence`,
    });
  }

  const result = schemaFor(dataset.exportName).safeParse(parsed);
  if (!result.success && result.error) {
    for (const zIssue of result.error.issues) {
      issues.push({
        species,
        file: relFile,
        path: zIssue.path.map(String).join("."),
        reason: zIssue.message,
      });
    }
  }
  return issues;
}

async function validateShared(dataDir: string): Promise<DataIssue[]> {
  const issues: DataIssue[] = [];
  const sharedDef = definitionsById.get("shared");
  if (!sharedDef) return issues;

  const dir = join(dataDir, "shared");
  let files: string[];
  try {
    files = (await readdir(dir)).sort();
  } catch (err) {
    return [
      {
        species: "_shared",
        file: relative(REPO_ROOT, dir),
        path: "",
        reason: `cannot read shared data directory: ${(err as Error).message}`,
      },
    ];
  }

  const allowed = allowedSourceFiles(sharedDef);
  const required = requiredSourceFiles(sharedDef);
  const byFile = datasetByFile(sharedDef);

  for (const file of files) {
    if (!file.endsWith(".json")) {
      issues.push({
        species: "_shared",
        file: relative(REPO_ROOT, join(dir, file)),
        path: "",
        reason: "unexpected non-JSON file in shared directory",
      });
      continue;
    }
    if (!allowed.has(file)) {
      issues.push({
        species: "_shared",
        file: relative(REPO_ROOT, join(dir, file)),
        path: "",
        reason: `unsupported shared dataset \`${file}\` (expected one of: ${[...allowed].sort().join(", ")})`,
      });
    }
  }

  for (const file of required) {
    if (!files.includes(file)) {
      issues.push({
        species: "_shared",
        file: relative(REPO_ROOT, join(dir, file)),
        path: "",
        reason: `required shared dataset \`${file}\` is missing`,
      });
    }
  }

  for (const file of files) {
    if (!file.endsWith(".json") || !allowed.has(file)) continue;
    const definition = byFile.get(file);
    if (!definition) continue;
    const abs = join(dir, file);
    const relFile = relative(REPO_ROOT, abs);
    let raw: string;
    try {
      raw = await readFile(abs, "utf-8");
    } catch (err) {
      issues.push({
        species: "_shared",
        file: relFile,
        path: "",
        reason: `cannot read file: ${(err as Error).message}`,
      });
      continue;
    }
    if (raw.trim().length === 0) {
      issues.push({
        species: "_shared",
        file: relFile,
        path: "",
        reason: "file is empty (zero-byte files are never valid)",
      });
      continue;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      issues.push({
        species: "_shared",
        file: relFile,
        path: "",
        reason: `invalid JSON: ${(err as Error).message}`,
      });
      continue;
    }
    for (const dup of findDuplicateTopLevelKeys(raw)) {
      issues.push({
        species: "_shared",
        file: relFile,
        path: dup.key,
        reason: `duplicate id \`${dup.key}\` (lines ${dup.lines.join(", ")})`,
      });
    }
    if (/(^|-)units\.json$/.test(file)) {
      const reason = validateSharedDataset(file, parsed);
      if (reason) {
        issues.push({ species: "_shared", file: relFile, path: "", reason });
      }
      continue;
    }
    const result = schemaFor(definition.exportName).safeParse(parsed);
    if (!result.success && result.error) {
      for (const zIssue of result.error.issues) {
        issues.push({
          species: "_shared",
          file: relFile,
          path: zIssue.path.map(String).join("."),
          reason: zIssue.message,
        });
      }
    }
  }
  return issues;
}

/** CLI entry: `tsx scripts/data/cli-validate.ts` (wired as `pnpm data:validate`). */
export async function runValidate(dataDir: string = DATA_DIR): Promise<void> {
  const result = await validateDataRoot(dataDir);
  if (result.ok) {
    console.log(
      `data validation passed (${result.species.length} species: ${result.species.join(", ")})`,
    );
    return;
  }
  for (const issue of result.issues) console.error(`  - ${formatIssue(issue)}`);
  throw new DataValidationError(result.issues);
}
