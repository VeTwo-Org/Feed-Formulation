import { join } from "node:path";
import { readJsonFile } from "./discover.js";
import type {
  LoadedDataset,
  SpeciesContext,
  SpeciesDataDefinition,
} from "./types.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function recordCount(value: unknown): number {
  if (Array.isArray(value)) return value.length;
  if (isRecord(value)) return Object.keys(value).length;
  return 0;
}

/**
 * Loads one species: meta + declared datasets. Files absent but marked
 * optional are skipped (the export stays absent — never fabricated).
 * Nothing is mutated; sources are only read.
 */
export async function loadSpecies(
  sourceRoot: string,
  definition: SpeciesDataDefinition,
): Promise<SpeciesContext> {
  const dir = join(sourceRoot, definition.sourceDirectory);
  const meta = await readJsonFile(
    join(dir, "meta.json"),
    `${definition.sourceDirectory}/meta.json`,
  );
  const datasets: LoadedDataset[] = [];
  for (const dataset of definition.datasets) {
    const display = `${definition.sourceDirectory}/${dataset.file}`;
    let data: unknown;
    try {
      data = await readJsonFile(join(dir, dataset.file), display);
    } catch (err) {
      if (dataset.required) throw err;
      continue;
    }
    datasets.push({ definition: dataset, data, records: recordCount(data) });
  }
  if (!isRecord(meta)) {
    throw new Error(`[${definition.id}] meta.json must be a JSON object`);
  }
  return { definition, meta, datasets };
}

/** Loads the shared directory (units, general catalog, feed units). */
export async function loadShared(
  sourceRoot: string,
  dirName: string,
  files: readonly string[],
): Promise<{ dir: string; data: Map<string, unknown> }> {
  const data = new Map<string, unknown>();
  for (const file of files) {
    data.set(
      file,
      await readJsonFile(join(sourceRoot, dirName, file), `${dirName}/${file}`),
    );
  }
  return { dir: dirName, data };
}
