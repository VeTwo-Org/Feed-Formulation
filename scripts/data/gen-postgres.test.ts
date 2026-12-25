import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { buildRelationalModel } from "./generator/relational.js";
import type { RelationalModel } from "./generator/relational.js";
import {
  generatePostgresSql,
  pgLiteral,
} from "./generator/targets/postgres.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

async function realRelational(): Promise<RelationalModel> {
  const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "data",
  });
  return buildRelationalModel(model, { generatorVersion: "1.0.0" });
}

describe("pgLiteral", () => {
  it("escapes quotes, keeps unicode/newlines/backslashes, handles NULL/bool/numbers", () => {
    assert.strictEqual(pgLiteral(null, "t"), "NULL");
    assert.strictEqual(pgLiteral(true, "t"), "TRUE");
    assert.strictEqual(pgLiteral(false, "t"), "FALSE");
    assert.strictEqual(pgLiteral(9.1, "t"), "9.1");
    assert.strictEqual(pgLiteral(0, "t"), "0");
    assert.strictEqual(pgLiteral(3350, "t"), "3350");
    assert.strictEqual(pgLiteral("plain", "t"), "'plain'");
    assert.strictEqual(pgLiteral("it's", "t"), "'it''s'");
    assert.strictEqual(pgLiteral('say "hi"', "t"), "'say \"hi\"'");
    assert.strictEqual(pgLiteral("naïve café %", "t"), "'naïve café %'");
    assert.strictEqual(pgLiteral("line1\nline2", "t"), "'line1\nline2'");
    assert.strictEqual(pgLiteral("back\\slash", "t"), "'back\\slash'");
    assert.strictEqual(pgLiteral("", "t"), "''");
    assert.throws(() => pgLiteral(Number.NaN, "t"), /non-finite/);
    assert.throws(() => pgLiteral(Number.POSITIVE_INFINITY, "t"), /non-finite/);
  });
});

describe("postgres schema", () => {
  it("emits schema, drops, tables, comments, data and indexes in order", async () => {
    const rel = await realRelational();
    const { artifacts } = generatePostgresSql(rel, {
      generatorVersion: "1.0.0",
    });
    const all = artifacts.find((a) => a.relPath === "all.sql")!;
    const sql = all.content;
    const order = [
      'CREATE SCHEMA IF NOT EXISTS "vetwo";',
      'DROP TABLE IF EXISTS "vetwo"."meta";',
      'CREATE TABLE "vetwo"."species" (',
      'COMMENT ON TABLE "vetwo"."species"',
      'INSERT INTO "vetwo"."species"',
      'CREATE INDEX IF NOT EXISTS "ix_species_feeds_feed"',
    ];
    let cursor = -1;
    for (const marker of order) {
      const at = sql.indexOf(marker);
      assert.ok(at > cursor, `marker out of order or missing: ${marker}`);
      cursor = at;
    }
    // Drops precede every create; every table is created exactly once.
    for (const table of rel.tables) {
      const drop = `DROP TABLE IF EXISTS "vetwo"."${table.name}";`;
      const create = `CREATE TABLE "vetwo"."${table.name}" (`;
      assert.ok(sql.includes(drop), `missing ${drop}`);
      assert.strictEqual(
        sql.split(create).length - 1,
        1,
        `${table.name} created more than once`,
      );
      assert.ok(
        sql.indexOf(drop) < sql.indexOf(create),
        `${table.name} drop must precede create`,
      );
    }
  });

  it("declares primary keys, foreign keys and real types", async () => {
    const rel = await realRelational();
    const { artifacts } = generatePostgresSql(rel, {
      generatorVersion: "1.0.0",
    });
    const sql = artifacts.find((a) => a.relPath === "all.sql")!.content;
    assert.ok(sql.includes('PRIMARY KEY ("species_id", "feed_id")'));
    assert.ok(
      sql.includes(
        'FOREIGN KEY ("feed_id") REFERENCES "vetwo"."feeds" ("feed_id")',
      ),
    );
    assert.ok(
      sql.includes(
        'FOREIGN KEY ("species_id", "feed_id") REFERENCES "vetwo"."feed_constraints" ("species_id", "feed_id")',
      ),
    );
    assert.ok(sql.includes('"cp" NUMERIC'));
    assert.ok(sql.includes('"option_index" INTEGER'));
    assert.ok(sql.includes('"feed_id" TEXT NOT NULL'));
  });

  it("batches inserts deterministically within sane sizes", async () => {
    const rel = await realRelational();
    const { artifacts } = generatePostgresSql(rel, {
      generatorVersion: "1.0.0",
    });
    const sql = artifacts.find((a) => a.relPath === "all.sql")!.content;
    const statements = sql
      .split(";\n")
      .filter((s) => s.startsWith("INSERT INTO"));
    assert.ok(statements.length > 20);
    for (const stmt of statements) {
      const tuples = stmt
        .split("\n")
        .filter((line) => line.startsWith("  (")).length;
      assert.ok(tuples >= 1 && tuples <= 500, `batch of ${tuples} rows`);
    }
    // No timestamps anywhere; file ends with a newline.
    assert.ok(!/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(sql));
    assert.ok(sql.endsWith("\n"));
  });
});

describe("postgres data", () => {
  it("loads all rows with exact representative values", async () => {
    const rel = await realRelational();
    const { artifacts } = generatePostgresSql(rel, {
      generatorVersion: "1.0.0",
    });
    const all = artifacts.find((a) => a.relPath === "all.sql")!;
    assert.strictEqual(all.rows, 1577);
    assert.strictEqual(all.tables, 23);
    const lines = all.content.split("\n");
    const corn = lines.find((l) => l.includes("'corn_grain'"))!;
    assert.ok(
      corn.includes("'horse'") && corn.includes("9.1"),
      `corn_grain carries cp 9.1: ${corn}`,
    );
    const yellow = lines.find((l) => l.includes("'yellow_corn'"))!;
    assert.ok(
      yellow.includes("'shared'") &&
        yellow.includes("7.7") &&
        yellow.includes("3350"),
      `yellow_corn carries cp 7.7 / poultryMe 3350: ${yellow}`,
    );
    assert.ok(
      all.content.includes("'heifer'") && all.content.includes("'steer'"),
    );
    assert.ok(
      all.content.includes(
        "('horse', 'alfalfa_fresh_late_vegetation', 'maxFraction', 0.5)",
      ),
    );
  });

  it("scopes per-species files to own rows plus required shared rows", async () => {
    const rel = await realRelational();
    const { artifacts } = generatePostgresSql(rel, {
      generatorVersion: "1.0.0",
    });
    const paths = artifacts.map((a) => a.relPath).sort();
    assert.deepStrictEqual(paths, [
      "all.sql",
      "beef.sql",
      "dairy.sql",
      "goat.sql",
      "horse.sql",
      "poultry.sql",
      "rabbit.sql",
      "sheep.sql",
    ]);
    const horse = artifacts.find((a) => a.relPath === "horse.sql")!;
    assert.ok(!horse.content.includes("'dairy'"));
    assert.ok(!horse.content.includes("'data_version:dairy'"));
    assert.ok(horse.content.includes("'corn_grain'"));
    const poultry = artifacts.find((a) => a.relPath === "poultry.sql")!;
    // Poultry declares no feeds/requirements: schema complete, data absent.
    assert.ok(poultry.content.includes('CREATE TABLE "vetwo"."feeds"'));
    assert.ok(!poultry.content.includes('INSERT INTO "vetwo"."feeds"'));
    assert.ok(poultry.content.includes('INSERT INTO "vetwo"."shared_units"'));
  });

  it("honors --species selection with shared subsets", async () => {
    const rel = await realRelational();
    const { artifacts } = generatePostgresSql(rel, {
      only: ["beef"],
      generatorVersion: "1.0.0",
    });
    assert.deepStrictEqual(
      artifacts.map((a) => a.relPath),
      ["beef.sql"],
    );
    const beef = artifacts[0]!.content;
    assert.ok(beef.includes("'heifer'") && beef.includes("'steer'"));
    // No horse-scoped data rows (the word appears only in a comment).
    assert.ok(!beef.includes("('horse',"));
    assert.ok(!beef.includes("'corn_grain'"));
  });

  it("renders deterministically with a stable manifest", async () => {
    const rel = await realRelational();
    const first = generatePostgresSql(rel, { generatorVersion: "1.0.0" });
    const second = generatePostgresSql(rel, { generatorVersion: "1.0.0" });
    assert.deepStrictEqual(
      second.artifacts.map((a) => a.content),
      first.artifacts.map((a) => a.content),
    );
    assert.deepStrictEqual(second.manifest, first.manifest);
    assert.strictEqual(first.manifest.dialect, "postgresql");
    assert.match(first.manifest.overallSha256, /^[0-9a-f]{64}$/);
    assert.throws(
      () => generatePostgresSql(rel, { only: ["camel"] }),
      /unknown species/,
    );
  });
});
