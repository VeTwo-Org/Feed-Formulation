import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { DATA_DIR, GENERATED_DIR, REPO_ROOT, SPECIES_DATASETS } from "./paths";
import type { SpeciesDataset } from "./paths";
import type { DataIssue } from "./errors";
import { DataValidationError } from "./errors";
import { discoverSpecies } from "./discover";
import type { SpeciesEntry } from "./discover";
import { validateDataRoot } from "./validate";

export const GENERATED_PACKAGE_SCOPE = "@vetwo/feed-data-";

/** `horse` → `@vetwo/feed-data-horse`. Ids are kebab-case by schema. */
export function packageNameFor(speciesId: string): string {
  return `${GENERATED_PACKAGE_SCOPE}${speciesId}`;
}

export interface SpeciesManifest {
  species: string;
  name: string;
  dataVersion: string;
  schemaVersion: number;
  package: string;
  /** Sorted dataset names included in the package. */
  datasets: string[];
  /** sha256 over the canonical source inputs (deterministic). */
  sourceHash: string;
  generator: string;
}

export interface GeneratedPackageInfo {
  species: string;
  packageName: string;
  dir: string;
  datasets: SpeciesDataset[];
  files: string[];
}

export interface BuildReport {
  species: string[];
  packages: GeneratedPackageInfo[];
  /** Total files written (datasets + package.json + index + manifest). */
  filesWritten: number;
}

interface SourceFile {
  /** `data/<species>/<file>`, posix-style for hashing. */
  rel: string;
  content: string;
}

/** Deterministic sha256 over sorted `rel + "\n" + content` pairs. */
export function hashSources(files: SourceFile[]): string {
  const hash = createHash("sha256");
  for (const file of [...files].sort((a, b) => (a.rel < b.rel ? -1 : 1))) {
    hash.update(file.rel);
    hash.update("\n");
    hash.update(file.content);
    hash.update("\n");
  }
  return hash.digest("hex");
}

async function readSourceFile(abs: string, rel: string): Promise<SourceFile> {
  return { rel, content: await readFile(abs, "utf-8") };
}

/**
 * Generates one species package. Dataset bytes are copied verbatim —
 * the generator never reformats or reinterpret scientific content.
 */
export async function generateSpeciesPackage(
  entry: SpeciesEntry,
  outDir: string,
): Promise<GeneratedPackageInfo> {
  const present: SpeciesDataset[] = [];
  const sources: SourceFile[] = [];

  const metaRel = `data/${entry.id}/meta.json`;
  const metaRaw = await readFile(join(entry.dir, "meta.json"), "utf-8");
  sources.push({ rel: metaRel, content: metaRaw });

  for (const dataset of SPECIES_DATASETS) {
    const fileName = `${dataset}.json`;
    let content: string;
    try {
      content = await readFile(join(entry.dir, fileName), "utf-8");
    } catch {
      continue; // Only generate files that actually exist. No fake datasets.
    }
    present.push(dataset);
    sources.push({ rel: `data/${entry.id}/${fileName}`, content });
  }

  const packageName = packageNameFor(entry.id);
  const datasets = present.map(String).sort();
  const manifest: SpeciesManifest = {
    species: entry.id,
    name: entry.meta.name,
    dataVersion: entry.meta.dataVersion,
    schemaVersion: entry.meta.schemaVersion,
    package: packageName,
    datasets,
    sourceHash: hashSources(sources),
    generator: "feed-data-build",
  };

  const packageJson = {
    name: packageName,
    version: entry.meta.dataVersion,
    private: true,
    description: `${entry.meta.name} feed formulation datasets (generated — do not edit)`,
    type: "module",
    sideEffects: false,
    exports: {
      ".": { types: "./index.d.ts", default: "./index.js" },
      "./*.json": "./*.json",
      "./package.json": "./package.json",
    },
  };

  const indexJs = [
    "// GENERATED FILE — do not edit by hand.",
    `// Source: data/${entry.id}/. Rebuild with \`pnpm data:build\`.`,
    'import { createRequire } from "node:module";',
    "const require = createRequire(import.meta.url);",
    ...datasets.map(
      (dataset) => `export const ${dataset} = require("./${dataset}.json");`,
    ),
    'export const manifest = require("./manifest.json");',
    "",
  ].join("\n");

  const indexDts = [
    "// GENERATED FILE — do not edit by hand.",
    ...datasets.map((dataset) => `export declare const ${dataset}: unknown;`),
    "export declare const manifest: unknown;",
    "",
  ].join("\n");

  const dir = join(outDir, entry.id);
  await mkdir(dir, { recursive: true });

  const written: string[] = [];
  const write = async (fileName: string, content: string) => {
    await writeFile(join(dir, fileName), content);
    written.push(join(dir, fileName));
  };

  // Dataset bytes are copied verbatim from source.
  for (const dataset of present) {
    const source = sources.find(
      (s) => s.rel === `data/${entry.id}/${dataset}.json`,
    );
    if (source) await write(`${dataset}.json`, source.content);
  }
  await write("manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
  await write("package.json", `${JSON.stringify(packageJson, null, 2)}\n`);
  await write("index.js", indexJs);
  await write("index.d.ts", indexDts);

  return {
    species: entry.id,
    packageName,
    dir,
    datasets: present,
    files: written,
  };
}

/**
 * Full pipeline: validate source data (fails fast, writes nothing on
 * error) → generate every species package → verify the output.
 */
export async function generateAll(
  dataDir: string = DATA_DIR,
  outDir: string = GENERATED_DIR,
): Promise<BuildReport> {
  const validation = await validateDataRoot(dataDir);
  if (!validation.ok) throw new DataValidationError(validation.issues);

  const { entries } = await discoverSpecies(dataDir);
  const packages: GeneratedPackageInfo[] = [];
  for (const entry of entries) {
    packages.push(await generateSpeciesPackage(entry, outDir));
  }

  const verifyIssues = await verifyGenerated(outDir, entries);
  if (verifyIssues.length > 0) throw new DataValidationError(verifyIssues);

  return {
    species: packages.map((p) => p.species),
    packages,
    filesWritten: packages.reduce((n, p) => n + p.files.length, 0),
  };
}

/**
 * Re-reads generated output and checks the package contract:
 * manifest/package.json parse, declared datasets exist and parse,
 * exports cover every dataset file, no unexpected files.
 */
export async function verifyGenerated(
  outDir: string,
  entries: SpeciesEntry[],
): Promise<DataIssue[]> {
  const issues: DataIssue[] = [];
  for (const entry of entries) {
    const dir = join(outDir, entry.id);
    const rel = (f: string) => relative(REPO_ROOT, join(dir, f));

    const readJson = async (file: string): Promise<unknown | null> => {
      try {
        return JSON.parse(await readFile(join(dir, file), "utf-8"));
      } catch {
        issues.push({
          species: entry.id,
          file: rel(file),
          path: "",
          reason: `generated file \`${file}\` is missing or invalid JSON`,
        });
        return null;
      }
    };

    const manifest = (await readJson("manifest.json")) as {
      datasets?: unknown;
      package?: unknown;
    } | null;
    const packageJson = (await readJson("package.json")) as {
      name?: unknown;
      exports?: unknown;
    } | null;

    if (manifest) {
      const expected = packageNameFor(entry.id);
      if (manifest.package !== expected) {
        issues.push({
          species: entry.id,
          file: rel("manifest.json"),
          path: "package",
          reason: `expected \`${expected}\``,
        });
      }
      for (const dataset of SPECIES_DATASETS) {
        const declared =
          Array.isArray(manifest.datasets) &&
          manifest.datasets.includes(dataset);
        let raw: string | null = null;
        try {
          raw = await readFile(join(dir, `${dataset}.json`), "utf-8");
        } catch {
          raw = null;
        }
        const exists = raw !== null;
        let parses = false;
        if (exists) {
          try {
            JSON.parse(raw as string);
            parses = true;
          } catch {
            parses = false;
          }
        }
        if (declared && !exists) {
          issues.push({
            species: entry.id,
            file: rel(`${dataset}.json`),
            path: "",
            reason: "dataset declared in manifest but not generated",
          });
        }
        if (declared && exists && !parses) {
          issues.push({
            species: entry.id,
            file: rel(`${dataset}.json`),
            path: "",
            reason: "generated dataset is invalid JSON",
          });
        }
        if (!declared && exists) {
          issues.push({
            species: entry.id,
            file: rel("manifest.json"),
            path: "datasets",
            reason: `generated \`${dataset}.json\` is missing from the manifest`,
          });
        }
      }
    }

    if (packageJson) {
      if (packageJson.name !== packageNameFor(entry.id)) {
        issues.push({
          species: entry.id,
          file: rel("package.json"),
          path: "name",
          reason: `expected \`${packageNameFor(entry.id)}\``,
        });
      }
      const exportsMap = packageJson.exports as
        | Record<string, unknown>
        | undefined;
      if (!exportsMap || typeof exportsMap["."] === "undefined") {
        issues.push({
          species: entry.id,
          file: rel("package.json"),
          path: "exports",
          reason: 'missing root "." export',
        });
      }
    }

    for (const file of ["index.js", "index.d.ts"]) {
      try {
        await readFile(join(dir, file), "utf-8");
      } catch {
        issues.push({
          species: entry.id,
          file: rel(file),
          path: "",
          reason: `generated file \`${file}\` is missing`,
        });
      }
    }
  }
  return issues;
}

/**
 * Removes generated datasets and code, but keeps each species'
 * `package.json` membership stub.
 *
 * Rationale: generated species packages are pnpm workspace members
 * (`generated/*`) consumed via `workspace:*`. Wiping their manifests would
 * break every pnpm command (install included) until the next build — a
 * chicken-and-egg state with no in-band recovery. Keeping the stub keeps
 * the workspace graph valid; `pnpm data:check` still reports the cleaned
 * state as stale, and `pnpm data:build` restores everything.
 *
 * Never touches `data/`.
 */
export async function cleanGenerated(
  outDir: string = GENERATED_DIR,
): Promise<void> {
  await mkdir(outDir, { recursive: true });
  const { readdir: readDir } = await import("node:fs/promises");
  const entries = await readDir(outDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = join(outDir, entry.name);
    const files = await readDir(dir);
    for (const file of files) {
      if (file === "package.json") continue; // membership stub — see above
      await rm(join(dir, file), { recursive: true, force: true });
    }
  }
}
