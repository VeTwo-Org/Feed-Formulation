import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { DATA_DIR, REPO_ROOT, SPECIES_DATASETS } from "./paths";
import type { SpeciesDataset } from "./paths";
import type { DataIssue } from "./errors";
import { DataValidationError, formatIssue } from "./errors";
import { discoverSpecies } from "./discover";
import type { SpeciesEntry } from "./discover";
import {
  FeedDatasetSchema,
  MineralLimitsDatasetSchema,
  RequirementsDatasetSchema,
  validateSharedDataset,
} from "./schema";
import { findDuplicateTopLevelKeys } from "./duplicateKeys";

export interface ValidationResult {
  ok: boolean;
  issues: DataIssue[];
  /** Sorted species ids that passed discovery. */
  species: string[];
}

const DATASET_SCHEMAS: Record<
  SpeciesDataset,
  {
    parse: (data: unknown) => {
      success: boolean;
      error?: { issues: { path: (string | number)[]; message: string }[] };
    };
  }
> = {
  feeds: FeedDatasetSchema,
  requirements: RequirementsDatasetSchema,
  minerals: MineralLimitsDatasetSchema,
};

/**
 * Validates the whole source-data tree:
 * discovery → meta → required datasets → per-file JSON/schema/ID checks
 * → shared data. Returns every issue found (does not stop at the first).
 */
export async function validateDataRoot(
  dataDir: string = DATA_DIR,
): Promise<ValidationResult> {
  const issues: DataIssue[] = [];
  const { entries, issues: discoveryIssues } = await discoverSpecies(dataDir);
  issues.push(...discoveryIssues);

  for (const entry of entries) {
    issues.push(...(await validateSpecies(entry, dataDir)));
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
  dataDir: string,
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

  // Unknown files: only meta + known datasets (+ .gitkeep) are allowed.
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
    const base = file.slice(0, -".json".length);
    if (!(SPECIES_DATASETS as readonly string[]).includes(base)) {
      issues.push({
        species: id,
        file: relative(REPO_ROOT, join(dir, file)),
        path: "",
        reason: `unsupported dataset \`${file}\` (expected one of: ${SPECIES_DATASETS.map((d) => `${d}.json`).join(", ")})`,
      });
    }
  }

  // Required datasets declared by meta.json.
  for (const required of entry.meta.requiredDatasets ?? []) {
    const candidate = join(dir, `${required}.json`);
    try {
      const st = await stat(candidate);
      if (!st.isFile()) throw new Error("not a file");
    } catch {
      issues.push({
        species: id,
        file: relative(REPO_ROOT, candidate),
        path: "",
        reason: `required dataset \`${required}.json\` (declared in meta.json) is missing`,
      });
    }
  }

  // Validate each supported dataset file that exists.
  for (const dataset of SPECIES_DATASETS) {
    const file = join(dir, `${dataset}.json`);
    const rel = relative(REPO_ROOT, file);
    let raw: string;
    try {
      raw = await readFile(file, "utf-8");
    } catch {
      continue; // absent and not required — nothing to check
    }
    issues.push(...validateJsonFile(id, rel, raw, dataset));
  }

  return issues;
}

function validateJsonFile(
  species: string,
  relFile: string,
  raw: string,
  dataset: SpeciesDataset,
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

  const result = DATASET_SCHEMAS[dataset].safeParse(parsed);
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
  const sharedDir = join(dataDir, "_shared");
  let files: string[];
  try {
    files = (await readdir(sharedDir))
      .filter((f) => f.endsWith(".json"))
      .sort();
  } catch {
    return issues; // no shared dir yet — nothing to check
  }
  for (const file of files) {
    const abs = join(sharedDir, file);
    const rel = relative(REPO_ROOT, abs);
    let raw: string;
    try {
      raw = await readFile(abs, "utf-8");
    } catch (err) {
      issues.push({
        species: "_shared",
        file: rel,
        path: "",
        reason: `cannot read file: ${(err as Error).message}`,
      });
      continue;
    }
    if (raw.trim().length === 0) {
      issues.push({
        species: "_shared",
        file: rel,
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
        file: rel,
        path: "",
        reason: `invalid JSON: ${(err as Error).message}`,
      });
      continue;
    }
    for (const dup of findDuplicateTopLevelKeys(raw)) {
      issues.push({
        species: "_shared",
        file: rel,
        path: dup.key,
        reason: `duplicate id \`${dup.key}\` (lines ${dup.lines.join(", ")})`,
      });
    }
    const reason = validateSharedDataset(file, parsed);
    if (reason)
      issues.push({ species: "_shared", file: rel, path: "", reason });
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
