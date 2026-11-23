import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { buildRelationalModel } from "./generator/relational.js";
import { generateCsvArtifacts } from "./generator/targets/csv.js";
import { generatePostgresSql } from "./generator/targets/postgres.js";
import { writeSqliteFile } from "./generator/targets/sqlite.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

async function readJson(relPath: string): Promise<unknown> {
  return JSON.parse(await readFile(join(REPO_ROOT, relPath), "utf-8"));
}

/** Naive CSV row lookup (asserted cells are comma/quote-free numerics/ids). */
function csvCell(
  content: string,
  idColumn: string,
  id: string,
  column: string,
): string {
  const lines = content.split("\n").filter((l) => l.length > 0);
  const header = lines[0]!.split(",");
  const idIdx = header.indexOf(idColumn);
  const colIdx = header.indexOf(column);
  assert.ok(idIdx >= 0 && colIdx >= 0, `columns ${idColumn}/${column} exist`);
  for (const line of lines.slice(1)) {
    const cells = line.split(",");
    if (cells[idIdx] === id) return cells[colIdx]!;
  }
  throw new Error(`row ${id} not found`);
}

async function buildAllFormats() {
  const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "data",
  });
  const rel = buildRelationalModel(model, { generatorVersion: "1.0.0" });
  const csv = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
  const pg = generatePostgresSql(rel, { generatorVersion: "1.0.0" });
  const dir = await mkdtemp(join(tmpdir(), "gen-xfmt-"));
  const dbPath = join(dir, "all.sqlite");
  writeSqliteFile(rel, "all", dbPath);
  return { csv, pg, dir, dbPath };
}

async function hashTree(root: string): Promise<string> {
  const h = createHash("sha256");
  const paths: string[] = [];
  async function walk(dir: string, prefix: string): Promise<void> {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const abs = join(dir, entry.name);
      const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(abs, relPath);
      else if ((await stat(abs)).isFile()) paths.push(relPath);
    }
  }
  await walk(root, "");
  for (const p of paths.sort()) {
    h.update(p);
    h.update(await readFile(join(root, p)));
  }
  return h.digest("hex");
}

describe("cross-format semantic parity", () => {
  it("horse Corn_Grain cp 9.1 survives JSON, CSV, PostgreSQL and SQLite", async () => {
    const json = (await readJson(
      "packages/feed-data-horse/feeds.json",
    )) as Record<string, { cp: number }>;
    assert.strictEqual(json["Corn_Grain"]?.cp, 9.1);
    const { csv, pg, dir, dbPath } = await buildAllFormats();
    try {
      const feedsCsv = csv.artifacts.find(
        (a) => a.relPath === "horse/feeds.csv",
      )!;
      assert.strictEqual(
        csvCell(feedsCsv.content, "feed_id", "Corn_Grain", "cp"),
        "9.1",
      );
      const allSql = pg.artifacts.find((a) => a.relPath === "all.sql")!.content;
      const cornLine = allSql
        .split("\n")
        .find((l) => l.includes("'Corn_Grain'"))!;
      assert.ok(
        cornLine.includes("9.1"),
        `PG Corn_Grain carries 9.1: ${cornLine}`,
      );
      const db = new DatabaseSync(dbPath);
      try {
        assert.strictEqual(
          (
            db
              .prepare("SELECT cp AS v FROM feeds WHERE feed_id = 'Corn_Grain'")
              .get() as { v: number }
          ).v,
          9.1,
        );
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("dairy requirement and beef ration option match everywhere", async () => {
    const dairyJson = (await readJson(
      "packages/feed-data-dairy/requirements.json",
    )) as Record<string, Record<string, Record<string, { cp: number }>>>;
    assert.strictEqual(
      dairyJson["maintenance_mature_lactating_cows"]?.["400"]?.cp,
      318,
    );
    const beefJson = (await readJson(
      "packages/feed-data-beef/requirements.json",
    )) as {
      heifer: { requirements: Record<string, { dm: number }[]> };
    };
    assert.strictEqual(beefJson.heifer.requirements["100"]?.[0]?.dm, 2.1);
    const { csv, pg, dir, dbPath } = await buildAllFormats();
    try {
      const dairyCsv = csv.artifacts.find(
        (a) => a.relPath === "dairy/requirements.csv",
      )!;
      const dairyLines = dairyCsv.content.split("\n");
      const header = dairyLines[0]!.split(",");
      const row = dairyLines
        .slice(1)
        .map((l) => l.split(","))
        .find(
          (c) => c[0] === "maintenance_mature_lactating_cows" && c[1] === "400",
        )!;
      assert.strictEqual(row[header.indexOf("cp")], "318");
      const allSql = pg.artifacts.find((a) => a.relPath === "all.sql")!.content;
      assert.ok(
        allSql.includes("('dairy', 'maintenance_mature_lactating_cows', '400'"),
      );
      assert.ok(allSql.includes("('beef', 'heifer', '100', 0,"));
      const db = new DatabaseSync(dbPath);
      try {
        assert.strictEqual(
          (
            db
              .prepare(
                "SELECT cp AS v FROM dairy_requirements WHERE group_name = 'maintenance_mature_lactating_cows' AND body_weight_kg = '400'",
              )
              .get() as { v: number }
          ).v,
          318,
        );
        assert.strictEqual(
          (
            db
              .prepare(
                "SELECT dm AS v FROM beef_requirements WHERE subtype = 'heifer' AND body_weight_kg = '100' AND option_index = 0",
              )
              .get() as { v: number }
          ).v,
          2.1,
        );
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("iodine ranges and constraint limits agree across formats", async () => {
    const mineralsJson = (await readJson(
      "packages/feed-data-horse/mineralRequirements.json",
    )) as Record<string, { i: [number, number] }>;
    assert.deepStrictEqual(mineralsJson["adult_minimum"]?.i, [0.1, 0.6]);
    const { csv, pg, dir, dbPath } = await buildAllFormats();
    try {
      const minCsv = csv.artifacts.find(
        (a) => a.relPath === "horse/mineral-requirements.csv",
      )!;
      assert.strictEqual(
        csvCell(minCsv.content, "condition", "adult_minimum", "i"),
        "0.1;0.6",
      );
      const allSql = pg.artifacts.find((a) => a.relPath === "all.sql")!.content;
      const blockAt = allSql.indexOf(
        'INSERT INTO "vetwo"."horse_mineral_requirements"',
      );
      assert.ok(blockAt >= 0);
      const blockLines = allSql.slice(blockAt).split("\n");
      const headerCols = blockLines[0]!
        .split("(")[1]!
        .split(")")[0]!
        .split(",")
        .map((c) => c.trim().replace(/"/g, ""));
      const dataLine = blockLines.find((l) => l.includes("'adult_minimum'"))!;
      const cells = dataLine
        .trim()
        .replace(/^\(/, "")
        .replace(/\)[,;]?$/, "")
        .split(",")
        .map((c) => c.trim().replace(/^'|'$/g, ""));
      const at = (col: string): string => cells[headerCols.indexOf(col)]!;
      assert.strictEqual(at("i_min"), "0.1");
      assert.strictEqual(at("i_max"), "0.6");
      assert.ok(
        allSql.includes(
          "('horse', 'Alfalfa_Fresh_Late_Vegetation', 'maxFraction', 0.5)",
        ),
      );
      const db = new DatabaseSync(dbPath);
      try {
        const iodine = db
          .prepare(
            "SELECT i_min AS a, i_max AS b FROM horse_mineral_requirements WHERE condition = 'adult_minimum'",
          )
          .get() as { a: number; b: number };
        assert.strictEqual(iodine.a, 0.1);
        assert.strictEqual(iodine.b, 0.6);
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("source immutability across all formats", () => {
  it("hash(data) is unchanged by generating every format", async () => {
    const before = await hashTree(SOURCE_ROOT);
    await buildAllFormats().then(async ({ dir }) => {
      await rm(dir, { recursive: true, force: true });
    });
    assert.strictEqual(await hashTree(SOURCE_ROOT), before);
  });
});
