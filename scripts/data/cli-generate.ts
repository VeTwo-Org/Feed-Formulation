import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  generateAllPackages,
  planAllFromModel,
  planAllPackages,
  writePlannedPackages,
} from "./generator/generate.js";
import { buildDataModel } from "./generator/model.js";
import { buildRelationalModel } from "./generator/relational.js";
import { generateCsvArtifacts } from "./generator/targets/csv.js";
import {
  generatePostgresSql,
  RELATIONAL_SCHEMA_VERSION,
} from "./generator/targets/postgres.js";
import { writeSqliteFile } from "./generator/targets/sqlite.js";
import { ALL_SPECIES } from "./generator/species.js";
import { GENERATOR_VERSION } from "./generator/generate.js";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

type Format = "json" | "csv" | "postgres" | "sqlite" | "all";
type Mode = "production" | "mock";

const MOCK_SOURCE = "scripts/data/fixtures/mock-data";

function usage(): void {
  console.log(`usage: pnpm data:generate [--species <id>] [--validate-only] [--source <dir>] [--format <name>] [--mock] [--help]

  --species <id>   generate only this species (repeatable); default: all
  --validate-only  validate sources without writing anything
  --source <dir>   source root, relative to repo or absolute (default: data)
  --format <name>  json (default) | csv | postgres | sqlite | all
                   every format consumes the same canonical model built
                   once — targets never re-read sources or each other
  --mock           generate from the synthetic mock fixtures
                   (source default: ${MOCK_SOURCE}; output: generated/mock/*)
                   production outputs can never be overwritten by mock runs
  --help           this message`);
}

/**
 * Output root for a multi-target format. Production stays under
 * generated/<name>; mock is fully isolated under generated/mock/<name>.
 */
function generatedDir(name: "csv" | "sql" | "sqlite", mode: Mode): string {
  const segments =
    mode === "mock" ? ["generated", "mock", name] : ["generated", name];
  const abs = join(REPO_ROOT, ...segments);
  const root =
    mode === "mock"
      ? join(REPO_ROOT, "generated", "mock")
      : join(REPO_ROOT, "generated");
  if (abs !== root && !abs.startsWith(root + sep)) {
    throw new Error(
      `refusing to write outside ${mode === "mock" ? "generated/mock/" : "generated/"}: ${name}`,
    );
  }
  return abs;
}

async function writeTextFile(
  dir: string,
  relPath: string,
  content: string,
): Promise<void> {
  const abs = join(dir, relPath);
  await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
  await writeFile(abs, content);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const only: string[] = [];
  let validateOnly = false;
  let mock = false;
  let sourceArg: string | undefined;
  let format: Format = "json";
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--help" || arg === "-h") {
      usage();
      return;
    } else if (arg === "--validate-only") {
      validateOnly = true;
    } else if (arg === "--mock") {
      mock = true;
    } else if (arg === "--species") {
      const id = args[i + 1];
      if (!id || id.startsWith("--")) {
        throw new Error("--species requires a value");
      }
      only.push(id);
      i += 1;
    } else if (arg === "--source") {
      const dir = args[i + 1];
      if (!dir || dir.startsWith("--")) {
        throw new Error("--source requires a value");
      }
      sourceArg = dir;
      i += 1;
    } else if (arg === "--format") {
      const name = args[i + 1];
      if (
        name !== "json" &&
        name !== "csv" &&
        name !== "postgres" &&
        name !== "sqlite" &&
        name !== "all"
      ) {
        throw new Error(
          "--format requires one of: json, csv, postgres, sqlite, all",
        );
      }
      format = name;
      i += 1;
    } else {
      throw new Error(`unknown argument ${JSON.stringify(arg)} (see --help)`);
    }
  }

  const mode: Mode = mock ? "mock" : "production";
  const source = sourceArg ?? (mock ? MOCK_SOURCE : "data");
  const sourceRoot = resolve(REPO_ROOT, source);
  const outRoot =
    mode === "mock"
      ? join(REPO_ROOT, "generated", "mock", "packages")
      : join(REPO_ROOT, "packages");
  const relSource = relative(REPO_ROOT, sourceRoot);
  const sourceDisplay =
    relSource !== "" && !relSource.startsWith("..")
      ? relSource.split(sep).join("/")
      : sourceRoot;
  const definitions = ALL_SPECIES;
  const selectedOnly = only.length > 0 ? only : undefined;
  const wantJson = format === "json" || format === "all";
  const wantCsv = format === "csv" || format === "all";
  const wantPostgres = format === "postgres" || format === "all";
  const wantSqlite = format === "sqlite" || format === "all";

  // Single-format JSON keeps the original path (it loads/validates once
  // internally); everything else shares one canonical model built below.
  if (format === "json") {
    if (validateOnly) {
      // Planning runs the full pipeline short of writing: discovery,
      // loading, validation and conflict checks all execute.
      const { planned } = await planAllPackages({
        repoRoot: REPO_ROOT,
        sourceRoot,
        outRoot,
        definitions,
        only: selectedOnly,
        mode,
      });
      const files = planned.reduce((n, p) => n + p.files.length, 0);
      console.log(
        `validate-only (${mode}): ${planned.length} package(s) valid, ${files} file(s) planned, nothing written`,
      );
      for (const pkg of planned) {
        console.log(
          `  ok ${pkg.definition.packageName} (${pkg.manifest.datasets.map((d) => d.name).join(", ")})`,
        );
      }
      return;
    }
    const report = await generateAllPackages({
      repoRoot: REPO_ROOT,
      sourceRoot,
      outRoot,
      definitions,
      only: selectedOnly,
      mode,
    });
    console.log(
      `generated ${report.packagesWritten} package(s), ${report.filesWritten} file(s) [${mode}]`,
    );
    for (const entry of report.species) {
      console.log(`  ${entry.packageName} (${entry.datasets.join(", ")})`);
      for (const note of entry.notes) console.log(`    note: ${note}`);
    }
    return;
  }

  // Multi-target path: load once, validate once, build the canonical model
  // once, then run every requested target off that same model. The model
  // always covers every species so all outputs share one schema; species
  // filtering happens per target below. The relational projection is built
  // at most once and shared by the two database adapters.
  const model = await buildDataModel(sourceRoot, definitions, {
    generatorVersion: GENERATOR_VERSION,
    sourceRootDisplay: sourceDisplay,
    mode,
  });
  const needRelational = wantPostgres || wantSqlite;
  // The projection always covers every loaded species: adapters filter
  // rows per scope, so `all` and per-species outputs share one schema
  // and differ only in row subsets.
  const rel = needRelational
    ? buildRelationalModel(model, { generatorVersion: GENERATOR_VERSION })
    : null;

  if (validateOnly) {
    const parts = [
      `canonical model valid for ${model.metadata.speciesIds.join(", ")}`,
    ];
    if (rel) {
      parts.push(
        `relational projection valid (${rel.tables.length} tables, ${rel.rows.length} rows)`,
      );
    }
    console.log(`validate-only: ${parts.join("; ")}; nothing written`);
    return;
  }

  if (wantJson) {
    const { planned } = await planAllFromModel(model, {
      repoRoot: REPO_ROOT,
      sourceRoot,
      outRoot,
      definitions,
      only: selectedOnly,
      generatorVersion: GENERATOR_VERSION,
      mode,
    });
    const report = await writePlannedPackages(
      {
        repoRoot: REPO_ROOT,
        sourceRoot,
        outRoot,
        definitions,
        only: selectedOnly,
        generatorVersion: GENERATOR_VERSION,
        mode,
      },
      planned,
    );
    console.log(
      `generated ${report.packagesWritten} package(s), ${report.filesWritten} file(s)`,
    );
  }

  if (wantCsv) {
    const csvOut = generatedDir("csv", mode);
    const { artifacts, manifest, skipped } = generateCsvArtifacts(model, {
      only: selectedOnly,
      generatorVersion: GENERATOR_VERSION,
    });
    for (const artifact of artifacts) {
      await writeTextFile(csvOut, artifact.relPath, artifact.content);
    }
    await mkdir(csvOut, { recursive: true });
    await writeFile(
      join(csvOut, "manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    console.log(
      `generated ${artifacts.length} CSV table(s) under generated/${mode === "mock" ? "mock/" : ""}csv (+ manifest.json)`,
    );
    for (const skip of skipped) {
      console.log(`  skip ${skip.species}/${skip.table}: ${skip.reason}`);
    }
  }

  if (wantPostgres && rel) {
    const sqlOut = generatedDir("sql", mode);
    const { artifacts, manifest } = generatePostgresSql(rel, {
      only: selectedOnly,
      generatorVersion: GENERATOR_VERSION,
    });
    for (const artifact of artifacts) {
      await writeTextFile(sqlOut, artifact.relPath, artifact.content);
    }
    await mkdir(sqlOut, { recursive: true });
    await writeFile(
      join(sqlOut, "manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    console.log(
      `generated ${artifacts.length} PostgreSQL script(s) under generated/${mode === "mock" ? "mock/" : ""}sql (+ manifest.json)`,
    );
    for (const artifact of artifacts) {
      console.log(
        `  ${artifact.relPath} (${artifact.tables} tables, ${artifact.rows} rows)`,
      );
    }
    console.log(
      `  load with: psql <db> -v ON_ERROR_STOP=1 -f generated/${mode === "mock" ? "mock/" : ""}sql/all.sql`,
    );
  }

  if (wantSqlite && rel) {
    const sqliteOut = generatedDir("sqlite", mode);
    await mkdir(sqliteOut, { recursive: true });
    const scopes = selectedOnly ?? ["all", ...rel.speciesIds];
    const files: {
      path: string;
      bytes: number;
      tables: number;
      rows: number;
    }[] = [];
    for (const scope of scopes) {
      const fileName = `${scope === "all" ? "all" : scope}.sqlite`;
      const result = writeSqliteFile(rel, scope, join(sqliteOut, fileName));
      files.push({
        path: fileName,
        bytes: result.bytes,
        tables: result.tables,
        rows: result.rows,
      });
      console.log(
        `  ${fileName} (${result.tables} tables, ${result.rows} rows, ${result.bytes} bytes)`,
      );
    }
    const manifest = {
      generator: "scripts/data",
      generatorVersion: GENERATOR_VERSION,
      relationalSchemaVersion: RELATIONAL_SCHEMA_VERSION,
      dialect: "sqlite",
      scope: (selectedOnly ?? ["all"]).join(","),
      files,
    };
    await writeFile(
      join(sqliteOut, "manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    console.log(
      `generated ${files.length} SQLite database(s) under generated/${mode === "mock" ? "mock/" : ""}sqlite (+ manifest.json)`,
    );
  }
}

try {
  await main();
} catch (err) {
  console.error(`data:generate failed: ${(err as Error).message}`);
  process.exit(1);
}
