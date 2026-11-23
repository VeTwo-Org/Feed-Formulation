import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { buildRelationalModel } from "./generator/relational.js";
import type { RelationalModel } from "./generator/relational.js";
import {
  sqliteCreateTable,
  writeSqliteFile,
} from "./generator/targets/sqlite.js";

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

async function tempFile(name: string): Promise<{ dir: string; path: string }> {
  const dir = await mkdtemp(join(tmpdir(), "gen-sqlite-"));
  return { dir, path: join(dir, name) };
}

/** Deterministic logical dump: schema + ordered rows + indexes. */
function logicalDump(db: DatabaseSync): string {
  const parts: string[] = [];
  const schema = db
    .prepare(
      "SELECT type, name, sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY type, name",
    )
    .all() as { type: string; name: string; sql: string }[];
  for (const entry of schema) {
    parts.push(`${entry.type}:${entry.name}:${entry.sql}`);
  }
  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    )
    .all() as { name: string }[];
  for (const { name } of tables) {
    const cols = (
      db.prepare(`PRAGMA table_info(${JSON.stringify(name)})`).all() as {
        name: string;
      }[]
    ).map((c) => c.name);
    const order = cols.map((c) => JSON.stringify(c)).join(", ");
    const rows = db
      .prepare(`SELECT ${order} FROM ${JSON.stringify(name)} ORDER BY ${order}`)
      .all();
    parts.push(`rows:${name}:${JSON.stringify(rows)}`);
  }
  return parts.join("\n");
}

describe("sqlite creation", () => {
  it("writes a real database file with all tables", async () => {
    const rel = await realRelational();
    const { dir, path } = await tempFile("all.sqlite");
    try {
      const result = writeSqliteFile(rel, "all", path);
      assert.strictEqual(result.tables, 23);
      assert.strictEqual(result.rows, 1577);
      assert.ok(result.bytes > 100000);
      const db = new DatabaseSync(path);
      try {
        const tables = db
          .prepare(
            "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
          )
          .all() as { name: string }[];
        const names = tables.map((t) => t.name);
        assert.ok(
          names.includes("feeds") && names.includes("beef_requirements"),
        );
        assert.strictEqual(names.length, 23);
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("rejects unknown scopes without leaving a file", async () => {
    const rel = await realRelational();
    const { dir, path } = await tempFile("bogus.sqlite");
    try {
      assert.throws(
        () => writeSqliteFile(rel, "camel", path),
        /unknown species scope/,
      );
      const { existsSync } = await import("node:fs");
      assert.ok(!existsSync(path) && !existsSync(`${path}.tmp-${process.pid}`));
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("sqlite schema", () => {
  it("mirrors the projection with keys, types and indexes", async () => {
    const rel = await realRelational();
    const { dir, path } = await tempFile("all.sqlite");
    try {
      writeSqliteFile(rel, "all", path);
      const db = new DatabaseSync(path);
      try {
        const feeds = db.prepare("PRAGMA table_info(feeds)").all() as {
          name: string;
          type: string;
          notnull: number;
          pk: number;
        }[];
        const byName = new Map(feeds.map((c) => [c.name, c]));
        assert.strictEqual(byName.get("feed_id")?.type, "TEXT");
        assert.strictEqual(byName.get("cp")?.type, "NUMERIC");
        assert.strictEqual(byName.get("feed_id")?.pk, 1);
        const beef = db
          .prepare("PRAGMA table_info(beef_requirements)")
          .all() as {
          name: string;
          type: string;
        }[];
        assert.strictEqual(
          beef.find((c) => c.name === "option_index")?.type,
          "INTEGER",
        );
        // No pricing table survives in the database output.
        const tableNames = db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
          .all() as { name: string }[];
        assert.ok(!tableNames.some((t) => t.name === "prices"));
        const fkList = db
          .prepare("PRAGMA foreign_key_list(species_feeds)")
          .all() as {
          table: string;
        }[];
        assert.deepStrictEqual(
          [...new Set(fkList.map((f) => f.table))].sort(),
          ["feeds", "species"],
        );
        const indexes = db
          .prepare("PRAGMA index_list(species_feeds)")
          .all() as { name: string }[];
        assert.ok(indexes.some((i) => i.name === "ix_species_feeds_feed"));
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("creates SQLite DDL without PostgreSQL-isms", async () => {
    const rel = await realRelational();
    for (const table of rel.tables) {
      const ddl = sqliteCreateTable(table);
      assert.ok(
        !ddl.includes("vetwo."),
        `${table.name} must not be schema-qualified`,
      );
      assert.ok(!/COMMENT ON/i.test(ddl));
      assert.ok(!/NUMERIC\(\d+\)|VARCHAR|JSONB|IDENTITY/i.test(ddl));
    }
  });
});

describe("sqlite data", () => {
  it("holds exact representative values with species isolation", async () => {
    const rel = await realRelational();
    const { dir, path } = await tempFile("all.sqlite");
    try {
      writeSqliteFile(rel, "all", path);
      const db = new DatabaseSync(path);
      try {
        assert.strictEqual(
          (
            db
              .prepare("SELECT cp AS v FROM feeds WHERE feed_id = 'Corn_Grain'")
              .get() as { v: number }
          ).v,
          9.1,
        );
        assert.deepStrictEqual(
          (
            db
              .prepare("SELECT DISTINCT subtype AS s FROM beef_requirements")
              .all() as { s: string }[]
          ).map((r) => r.s),
          ["heifer", "steer"],
        );
        const iodine = db
          .prepare(
            "SELECT i_min AS a, i_max AS b FROM horse_mineral_requirements WHERE condition = 'adult_minimum'",
          )
          .get() as { a: number; b: number };
        assert.strictEqual(iodine.a, 0.1);
        assert.strictEqual(iodine.b, 0.6);
        assert.strictEqual(
          (
            db
              .prepare(
                "SELECT limit_value AS v FROM feed_constraint_limits WHERE feed_id = 'Alfalfa_Fresh_Late_Vegetation' AND limit_name = 'maxFraction'",
              )
              .get() as { v: number }
          ).v,
          0.5,
        );
        assert.strictEqual(
          (
            db.prepare("SELECT COUNT(*) AS n FROM species_feeds").get() as {
              n: number;
            }
          ).n,
          371,
        );
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("scopes per-species files correctly", async () => {
    const rel = await realRelational();
    const { dir, path } = await tempFile("horse.sqlite");
    try {
      const result = writeSqliteFile(rel, "horse", path);
      // Horse rows + required shared rows (feeds/units/feed-units) +
      // global meta; other species' data_version rows are excluded.
      assert.strictEqual(result.rows, 807);
      const db = new DatabaseSync(path);
      try {
        assert.strictEqual(
          (
            db
              .prepare("SELECT COUNT(*) AS n FROM horse_requirements")
              .get() as { n: number }
          ).n,
          248,
        );
        assert.strictEqual(
          (
            db
              .prepare("SELECT COUNT(*) AS n FROM dairy_requirements")
              .get() as { n: number }
          ).n,
          0,
        );
        assert.strictEqual(
          (
            db.prepare("SELECT COUNT(*) AS n FROM shared_units").get() as {
              n: number;
            }
          ).n > 100,
          true,
        );
        // Only own + shared data versions; other species' versions excluded.
        assert.deepStrictEqual(
          (
            db
              .prepare(
                "SELECT key AS k FROM meta WHERE key LIKE 'data_version:%' ORDER BY k",
              )
              .all() as { k: string }[]
          ).map((r) => r.k),
          ["data_version:horse", "data_version:shared"],
        );
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("sqlite integrity", () => {
  it("passes integrity_check with zero FK violations", async () => {
    const rel = await realRelational();
    const { dir, path } = await tempFile("all.sqlite");
    try {
      writeSqliteFile(rel, "all", path);
      const db = new DatabaseSync(path);
      try {
        assert.strictEqual(
          (
            db.prepare("PRAGMA integrity_check;").get() as {
              integrity_check: string;
            }
          ).integrity_check,
          "ok",
        );
        assert.deepStrictEqual(
          db.prepare("PRAGMA foreign_key_check;").all(),
          [],
        );
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("enforces foreign keys when the consumer enables them", async () => {
    const rel = await realRelational();
    const { dir, path } = await tempFile("all.sqlite");
    try {
      writeSqliteFile(rel, "all", path);
      const db = new DatabaseSync(path);
      try {
        db.exec("PRAGMA foreign_keys = ON;");
        assert.throws(
          () =>
            db
              .prepare(
                "INSERT INTO species_feeds (species_id, feed_id) VALUES ('horse', 'No_Such_Feed')",
              )
              .run(),
          /FOREIGN KEY constraint failed/,
        );
        // The failed insert leaves no trace.
        assert.strictEqual(
          (
            db
              .prepare(
                "SELECT COUNT(*) AS n FROM species_feeds WHERE feed_id = 'No_Such_Feed'",
              )
              .get() as { n: number }
          ).n,
          0,
        );
      } finally {
        db.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("is logically deterministic across generations", async () => {
    const rel = await realRelational();
    const first = await tempFile("first.sqlite");
    const second = await tempFile("second.sqlite");
    try {
      writeSqliteFile(rel, "all", first.path);
      writeSqliteFile(rel, "all", second.path);
      const a = new DatabaseSync(first.path);
      const b = new DatabaseSync(second.path);
      try {
        assert.strictEqual(logicalDump(b), logicalDump(a));
      } finally {
        a.close();
        b.close();
      }
    } finally {
      await rm(first.dir, { recursive: true, force: true });
      await rm(second.dir, { recursive: true, force: true });
    }
  });
});
