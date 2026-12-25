import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import {
  buildConstraints,
  buildNestedMap,
  buildRecordMap,
  buildRowGroups,
  buildUnitsTable,
  cellValue,
  escapeCell,
  generateCsvArtifacts,
  serializeCsv,
} from "./generator/targets/csv.js";
import type { DataModel } from "./generator/model.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

async function realModel(): Promise<DataModel> {
  return buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "data",
  });
}

/** Minimal RFC4180 parse-back for round-trip assertions. */
function parseCsv(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  let i = 0;
  const pushCell = () => {
    row.push(cell);
    cell = "";
  };
  while (i < content.length) {
    const ch = content[i]!;
    if (quoted) {
      if (ch === '"') {
        if (content[i + 1] === '"') {
          cell += '"';
          i += 2;
        } else {
          quoted = false;
          i += 1;
        }
      } else {
        cell += ch;
        i += 1;
      }
    } else if (ch === '"') {
      quoted = true;
      i += 1;
    } else if (ch === ",") {
      pushCell();
      i += 1;
    } else if (ch === "\n") {
      pushCell();
      rows.push(row);
      row = [];
      i += 1;
    } else if (ch === "\r") {
      i += 1;
    } else {
      cell += ch;
      i += 1;
    }
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

function rowsContain(
  rows: readonly (readonly string[])[],
  expected: readonly string[],
): boolean {
  const needle = JSON.stringify(expected);
  return rows.some((r) => JSON.stringify(r) === needle);
}

describe("csv serializer", () => {
  it("quotes commas, quotes and newlines; passes unicode through", () => {
    assert.strictEqual(escapeCell("plain"), "plain");
    assert.strictEqual(escapeCell("a,b"), '"a,b"');
    assert.strictEqual(escapeCell('say "hi"'), '"say ""hi"""');
    assert.strictEqual(escapeCell("line1\nline2"), '"line1\nline2"');
    assert.strictEqual(escapeCell("naïve café %"), "naïve café %");
    assert.strictEqual(
      serializeCsv(["a", "b"], [["x,y", "z"]]),
      'a,b\n"x,y",z\n',
    );
  });

  it("converts scalars deterministically; rejects nested values", () => {
    assert.strictEqual(cellValue(null, "$"), "");
    assert.strictEqual(cellValue(undefined, "$"), "");
    assert.strictEqual(cellValue(true, "$"), "true");
    assert.strictEqual(cellValue(9.1, "$"), "9.1");
    assert.strictEqual(cellValue(0, "$"), "0");
    assert.strictEqual(cellValue("s", "$"), "s");
    assert.strictEqual(cellValue([1.5, 1.75], "$"), "1.5;1.75");
    assert.strictEqual(cellValue([], "$"), "");
    assert.throws(() => cellValue({ a: 1 }, "$.x"), /nested object/);
    assert.throws(() => cellValue([{ a: 1 }], "$.x"), /non-scalar array/);
  });

  it("rejects ragged rows", () => {
    assert.throws(
      () => serializeCsv(["a", "b"], [["only-one"]]),
      /row has 1 cells/,
    );
  });
});

describe("csv table schemas", () => {
  it("recordMap emits id column plus sorted metric columns", () => {
    const t = buildRecordMap(
      { b: { y: 2 }, a: { x: 1, y: 3 } },
      "feed_id",
      "t",
    );
    assert.deepStrictEqual(t.header, ["feed_id", "x", "y"]);
    assert.deepStrictEqual(t.rows, [
      ["a", "1", "3"],
      ["b", "", "2"],
    ]);
  });

  it("nestedMap tracks declared levels and unions metrics", () => {
    const t = buildNestedMap({ g1: { k1: { m: 1 } } }, ["group", "key"], "t");
    assert.deepStrictEqual(t.header, ["group", "key", "m"]);
    assert.deepStrictEqual(t.rows, [["g1", "k1", "1"]]);
  });

  it("nestedMap fails on depth mismatch instead of guessing", () => {
    assert.throws(
      () =>
        buildNestedMap({ g1: { k1: { k2: { m: 1 } } } }, ["group", "key"], "t"),
      /cannot represent nested object/,
    );
  });

  it("rowGroups keep groups on separate rows", () => {
    const t = buildRowGroups(
      {
        h: { requirements: { 100: [{ dm: 2 }] } },
        s: { requirements: { 100: [{ dm: 3 }] } },
      },
      "subtype",
      ["requirements"],
      ["bodyWeightKg"],
      "t",
    );
    assert.deepStrictEqual(t.header, ["subtype", "bodyWeightKg", "dm"]);
    assert.deepStrictEqual(t.rows, [
      ["h", "100", "2"],
      ["s", "100", "3"],
    ]);
  });

  it("constraints flatten limits with limit_ prefix", () => {
    const t = buildConstraints(
      { F: { solver: "warning", limits: { maxFraction: { value: 0.3 } } } },
      "t",
    );
    assert.deepStrictEqual(t.header, [
      "feed_id",
      "solver",
      "limit_maxFraction",
    ]);
    assert.deepStrictEqual(t.rows, [["F", "warning", "0.3"]]);
  });

  it("units tables use section/subgroup/key/value columns", () => {
    const t = buildUnitsTable(
      { sec: { g: { b: "y" } }, other: { h: { c: 1 } } },
      "t",
    );
    assert.deepStrictEqual(t.header, ["section", "subgroup", "key", "value"]);
    assert.ok(rowsContain(t.rows, ["sec", "g", "b", "y"]));
    assert.ok(rowsContain(t.rows, ["other", "h", "c", "1"]));
    // Mixed scalar leaves and groups fail loudly instead of guessing.
    assert.throws(
      () => buildUnitsTable({ sec: { a: "x", g: { b: "y" } } }, "t"),
      /mixes groups/,
    );
  });
});

describe("csv values from real sources", () => {
  it("horse feeds rows carry exact nutrient values", async () => {
    const model = await realModel();
    const out = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    const feeds = out.artifacts.find((a) => a.relPath === "horse/feeds.csv")!;
    const parsed = parseCsv(feeds.content);
    assert.ok(parsed[0]!.includes("feed_id"));
    assert.ok(parsed[0]!.includes("cp"));
    const corn = parsed.find((r) => r[0] === "corn_grain")!;
    const cpIndex = parsed[0]!.indexOf("cp");
    assert.strictEqual(corn[cpIndex], "9.1");
    assert.strictEqual(parsed.length - 1, 41);
  });

  it("beef rows carry the subtype column with both groups", async () => {
    const model = await realModel();
    const out = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    const req = out.artifacts.find(
      (a) => a.relPath === "beef/requirements.csv",
    )!;
    assert.strictEqual(req.columns[0], "subtype");
    const parsed = parseCsv(req.content);
    const subtypes = new Set(parsed.slice(1).map((r) => r[0]));
    assert.deepStrictEqual(subtypes, new Set(["heifer", "steer"]));
  });

  it("shared tables exist once, not per species", async () => {
    const model = await realModel();
    const out = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    const paths = out.artifacts.map((a) => a.relPath);
    assert.ok(paths.includes("shared/units.csv"));
    assert.ok(paths.includes("shared/feeds.csv"));
    assert.ok(paths.includes("shared/feed-units.csv"));
  });
});

describe("csv nested and empty data", () => {
  it("arrays join with semicolons; consumption ranges stay intact", async () => {
    const model = await realModel();
    const out = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    const consumption = out.artifacts.find(
      (a) => a.relPath === "horse/consumption.csv",
    )!;
    const parsed = parseCsv(consumption.content);
    const header = parsed[0]!;
    assert.strictEqual(header[0], "condition");
    const row = parsed.find((r) => r[0] === "adult_minimum")!;
    assert.strictEqual(row[header.indexOf("forage")], "1.5;1.75");
  });

  it("intentionally empty sources produce no tables", async () => {
    const model = await realModel();
    const out = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    const poultry = out.artifacts.filter((a) =>
      a.relPath.startsWith("poultry/"),
    );
    assert.deepStrictEqual(poultry, []);
    assert.ok(out.skipped.some((s) => s.species === "poultry"));
    assert.ok(
      !out.artifacts.some((a) => a.relPath === "dairy/feed-constraints.csv"),
    );
  });
});

describe("csv cross-format consistency", () => {
  it("every CSV table round-trips to its model semantics", async () => {
    const model = await realModel();
    const out = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    // Record-map tables: row count equals source record count.
    const expectedCounts: Record<string, number> = {
      "horse/feeds.csv": 41,
      "horse/minerals-limits.csv": 2,
      "shared/feeds.csv": 66,
      "dairy/milk-production.csv": 6,
      "rabbit/requirements.csv": 4,
    };
    for (const [rel, rows] of Object.entries(expectedCounts)) {
      const artifact = out.artifacts.find((a) => a.relPath === rel)!;
      assert.ok(artifact !== undefined, `${rel} exists`);
      assert.strictEqual(artifact.rows, rows, `${rel} row count`);
    }
    // Spot values survive both representations.
    const req = out.artifacts.find(
      (a) => a.relPath === "dairy/requirements.csv",
    )!;
    const parsed = parseCsv(req.content);
    const header = parsed[0]!;
    const row = parsed.find(
      (r) => r[0] === "maintenance_mature_lactating_cows" && r[1] === "400",
    )!;
    assert.strictEqual(row[header.indexOf("cp")], "318");
    assert.strictEqual(row[header.indexOf("ne_l")], "7");
  });
});

describe("csv determinism", () => {
  it("two runs produce byte-identical artifacts", async () => {
    const model = await realModel();
    const first = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    const second = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    assert.deepStrictEqual(
      second.artifacts.map((a) => a.content),
      first.artifacts.map((a) => a.content),
    );
    assert.deepStrictEqual(second.manifest, first.manifest);
  });
});
