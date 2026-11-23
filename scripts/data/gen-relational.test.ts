import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalize } from "./generator/canonical.js";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { buildRelationalModel } from "./generator/relational.js";
import type { RelationalModel } from "./generator/relational.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

async function realRelational(): Promise<{ rel: RelationalModel }> {
  const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "data",
  });
  return { rel: buildRelationalModel(model, { generatorVersion: "1.0.0" }) };
}

function rowsFor(rel: RelationalModel, table: string) {
  return rel.rows.filter((r) => r.table === table);
}

describe("relational inventory", () => {
  it("declares every expected table with keys and relationships", async () => {
    const { rel } = await realRelational();
    const names = rel.tables.map((t) => t.name);
    for (const expected of [
      "species",
      "feeds",
      "species_feeds",
      "feed_constraints",
      "feed_constraint_limits",
      "horse_requirements",
      "horse_mineral_requirements",
      "horse_mineral_limits",
      "horse_consumption",
      "horse_dry_matter_basis",
      "dairy_requirements",
      "dairy_milk_production",
      "dairy_lactation",
      "dairy_dry_matter_intake",
      "beef_requirements",
      "goat_requirements",
      "sheep_requirements",
      "sheep_concentration_percent",
      "rabbit_requirements",
      "shared_units",
      "species_units",
      "shared_feed_units",
      "meta",
    ]) {
      assert.ok(names.includes(expected), `missing table ${expected}`);
    }
    // No invented tables beyond the declared projection.
    assert.strictEqual(names.length, 23);
    for (const table of rel.tables) {
      assert.ok(table.pk.length > 0, `${table.name} has a primary key`);
      for (const pk of table.pk) {
        assert.ok(
          table.columns.some((c) => c.name === pk),
          `${table.name} PK column ${pk} exists`,
        );
      }
      for (const fk of table.fks) {
        const ref = rel.tables.find((t) => t.name === fk.refTable);
        assert.ok(
          ref !== undefined,
          `${table.name} references known table ${fk.refTable}`,
        );
        for (const col of fk.refColumns) {
          assert.ok(
            ref!.columns.some((c) => c.name === col),
            `FK target column ${fk.refTable}.${col} exists`,
          );
        }
      }
    }
    // Foreign keys where the source establishes relationships.
    const junction = rel.tables.find((t) => t.name === "species_feeds")!;
    assert.deepStrictEqual(junction.fks.map((f) => f.refTable).sort(), [
      "feeds",
      "species",
    ]);
    const limits = rel.tables.find((t) => t.name === "feed_constraint_limits")!;
    assert.ok(limits.fks.some((f) => f.refTable === "feed_constraints"));
  });

  it("uses NUMERIC for nutrition numbers and TEXT for keys", async () => {
    const { rel } = await realRelational();
    const feeds = rel.tables.find((t) => t.name === "feeds")!;
    const byName = new Map(feeds.columns.map((c) => [c.name, c]));
    assert.strictEqual(byName.get("feed_id")?.kind, "text");
    assert.strictEqual(byName.get("type")?.kind, "text");
    assert.strictEqual(byName.get("cp")?.kind, "numeric");
    assert.strictEqual(byName.get("poultryMe")?.kind, "numeric");
    const beef = rel.tables.find((t) => t.name === "beef_requirements")!;
    assert.strictEqual(
      beef.columns.find((c) => c.name === "option_index")?.kind,
      "integer",
    );
    assert.strictEqual(
      beef.columns.find((c) => c.name === "subtype")?.kind,
      "text",
    );
  });
});

describe("relational data", () => {
  it("unions shared and horse catalogs without duplication", async () => {
    const { rel } = await realRelational();
    const feeds = rowsFor(rel, "feeds");
    assert.strictEqual(feeds.length, 107);
    const ids = feeds.map((r) => String(r.values["feed_id"]));
    assert.strictEqual(new Set(ids).size, 107);
    const sources = new Set(
      feeds.map((r) => String(r.values["catalog_source"])),
    );
    assert.deepStrictEqual(sources, new Set(["shared", "horse"]));
    const junction = rowsFor(rel, "species_feeds");
    // 5 catalog species × 66 shared + 41 horse; poultry uses none.
    assert.strictEqual(junction.length, 5 * 66 + 41);
    assert.ok(!junction.some((r) => r.scope === "poultry"));
    const horseFeeds = junction.filter((r) => r.scope === "horse");
    assert.strictEqual(horseFeeds.length, 41);
  });

  it("keeps species isolated with beef heifer/steer distinct", async () => {
    const { rel } = await realRelational();
    const beef = rowsFor(rel, "beef_requirements");
    const subtypes = new Set(beef.map((r) => String(r.values["subtype"])));
    assert.deepStrictEqual(subtypes, new Set(["heifer", "steer"]));
    assert.ok(beef.length > 0);
    // No species table carries another species' scope.
    for (const row of rel.rows) {
      if (row.scope === "shared" || row.scope === "meta") continue;
      assert.ok(
        rel.speciesIds.includes(row.scope),
        `unexpected scope ${row.scope}`,
      );
    }
  });

  it("splits [min,max] ranges into exact numeric pairs", async () => {
    const { rel } = await realRelational();
    const minerals = rowsFor(rel, "horse_mineral_requirements").find(
      (r) => r.values["condition"] === "adult_minimum",
    )!;
    assert.strictEqual(minerals.values["i_min"], 0.1);
    assert.strictEqual(minerals.values["i_max"], 0.6);
    const consumption = rowsFor(rel, "horse_consumption").find(
      (r) => r.values["condition"] === "adult_minimum",
    )!;
    assert.strictEqual(consumption.values["forage_min"], 1.5);
    assert.strictEqual(consumption.values["forage_max"], 1.75);
  });

  it("normalizes constraints, limits, minerals and units", async () => {
    const { rel } = await realRelational();
    assert.strictEqual(rowsFor(rel, "feed_constraints").length, 41);
    assert.ok(rowsFor(rel, "feed_constraint_limits").length > 40);
    const maxFraction = rowsFor(rel, "feed_constraint_limits").find(
      (r) =>
        r.values["feed_id"] === "Alfalfa_Fresh_Late_Vegetation" &&
        r.values["limit_name"] === "maxFraction",
    )!;
    assert.strictEqual(maxFraction.values["limit_value"], 0.5);
    const calcium = rowsFor(rel, "horse_mineral_limits").find(
      (r) => r.values["mineral"] === "calcium",
    )!;
    assert.deepStrictEqual(
      [calcium.values["unit"], calcium.values["min"], calcium.values["max"]],
      ["g/day", 20, 120],
    );
    // Shared units live once; species overlays carry a species scope.
    const shared = rowsFor(rel, "shared_units");
    assert.ok(shared.length > 100);
    assert.ok(shared.every((r) => r.scope === "shared"));
    const overlays = rowsFor(rel, "species_units");
    assert.ok(overlays.length > 0);
    assert.ok(
      overlays.every((r) => r.scope !== "shared" && r.scope !== "meta"),
    );
    assert.strictEqual(rowsFor(rel, "shared_feed_units").length, 23);
    assert.strictEqual(rowsFor(rel, "meta").length, 13);
  });

  it("enforces primary-key uniqueness per table", async () => {
    const { rel } = await realRelational();
    for (const table of rel.tables) {
      const seen = new Set<string>();
      for (const row of rowsFor(rel, table.name)) {
        const key = table.pk
          .map((c) => JSON.stringify(row.values[c] ?? null))
          .join("|");
        assert.ok(!seen.has(key), `${table.name} duplicate PK ${key}`);
        seen.add(key);
      }
    }
  });
});

describe("relational failures and determinism", () => {
  it("rejects unknown species loudly", async () => {
    const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    assert.throws(
      () => buildRelationalModel(model, { only: ["camel"] }),
      /unknown species/,
    );
  });

  it("builds byte-stable projections", async () => {
    const first = await realRelational();
    const second = await realRelational();
    assert.strictEqual(
      canonicalize(second.rel.tables),
      canonicalize(first.rel.tables),
    );
    assert.strictEqual(
      canonicalize(second.rel.rows),
      canonicalize(first.rel.rows),
    );
  });
});
