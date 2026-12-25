import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  consolidateUnits,
  discoverUnitOccurrences,
  existingContentAsOccurrences,
  isCatalogForm,
  isUnitKey,
  loadExistingCatalog,
  serializeCatalog,
  verifyCatalog,
} from "./units-consolidate";
import type { UnitDefinition, UnitOccurrence } from "./units-consolidate";

async function makePreview(
  layout: Record<string, Record<string, string>>,
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "units-"));
  for (const [dir, files] of Object.entries(layout)) {
    await mkdir(join(root, dir), { recursive: true });
    for (const [file, content] of Object.entries(files)) {
      await writeFile(join(root, dir, file), content);
    }
  }
  return root;
}

const occ = (
  key: string,
  value: unknown,
  file: string,
  path: string,
): UnitOccurrence => ({ key, value, source: { file, path } });

describe("units discovery", () => {
  it("Test 1 — discovers unit definitions nested deeply", async () => {
    const root = await makePreview({
      proposed: {
        "nested.json": JSON.stringify({
          level1: { level2: { unit: "g/day", other: 1 } },
          list: [{ units: { dm: "%" } }],
        }),
      },
    });
    const { occurrences, filesScanned, warnings } =
      await discoverUnitOccurrences(root);
    assert.equal(filesScanned, 1);
    assert.deepEqual(warnings, []);
    assert.deepEqual(occurrences.map((o) => o.source.path).sort(), [
      "$.level1.level2.unit",
      "$.list[0].units",
    ]);
  });

  it("Test 2 — discovers unit, units, Units and unites keys", async () => {
    assert.equal(isUnitKey("unit"), true);
    assert.equal(isUnitKey("units"), true);
    assert.equal(isUnitKey("Units"), true);
    assert.equal(isUnitKey("unites"), true);
    assert.equal(isUnitKey("minerals_unit"), true);
    assert.equal(isUnitKey("cp"), false);
    const root = await makePreview({
      a: {
        "x.json": JSON.stringify({
          unit: "g/day",
          units: { dm: "%" },
          Units: { cp: "%" },
          unites: { ne: 1 },
          weight: "kg",
        }),
      },
    });
    const { occurrences } = await discoverUnitOccurrences(root);
    assert.deepEqual(occurrences.map((o) => o.key).sort(), [
      "Units",
      "unit",
      "unites",
      "units",
    ]);
  });
});

describe("units consolidation", () => {
  it("Test 3 — exact duplicates share one definition with all sources", async () => {
    const defs = consolidateUnits(
      [
        occ("unit", "g/day", "a.json", "$.x.unit"),
        occ("unit", "g/day", "b.json", "$.y.unit"),
        occ("unit", "g/d", "c.json", "$.z.unit"),
      ],
      [],
    );
    assert.equal(defs.length, 2);
    const merged = defs.find((d) => d.value === "g/day")!;
    assert.deepEqual(merged.sources.map((s) => s.file).sort(), [
      "a.json",
      "b.json",
    ]);
    assert.match(merged.id, /^def-\d{3}$/);
  });

  it("Test 4 — conflicting definitions are both preserved", async () => {
    const defs = consolidateUnits(
      [
        occ("units", { dm: "%" }, "a.json", "$.units"),
        occ("units", { dm: "Kg" }, "b.json", "$.units"),
        occ("Units", { dm: "%" }, "c.json", "$.Units"),
      ],
      [],
    );
    // Same key + different value → separate; different key → separate.
    assert.equal(defs.length, 3);
    const keys = defs.map((d) => d.key).sort();
    assert.deepEqual(keys, ["Units", "units", "units"]);
  });

  it("Test 5 — every discovered occurrence is represented (no loss)", async () => {
    const occurrences = [
      occ("unit", "g/day", "a.json", "$.x.unit"),
      occ("units", { dm: "%" }, "a.json", "$.units"),
      occ("unites", [1, 2], "b.json", "$.unites"),
    ];
    const defs = consolidateUnits(occurrences, []);
    assert.deepEqual(verifyCatalog(defs, occurrences, []), []);
  });

  it("Test 6 — every definition traces to source file and JSON path", async () => {
    const defs = consolidateUnits(
      [occ("unit", null, "a.json", "$.x.unit")],
      [],
    );
    assert.equal(defs.length, 1);
    assert.deepEqual(defs[0]?.sources, [{ file: "a.json", path: "$.x.unit" }]);
    // Null values survive untouched.
    assert.equal(defs[0]?.value, null);
  });

  it("Test 7 — output is deterministic across runs", async () => {
    const occurrences = [
      occ("units", { b: 2, a: 1 }, "b.json", "$.units"),
      occ("unit", "g/day", "a.json", "$.x.unit"),
    ];
    const first = serializeCatalog(consolidateUnits(occurrences, []));
    const second = serializeCatalog(
      consolidateUnits([...occurrences].reverse(), []),
    );
    assert.equal(first, second);
    assert.ok(first.endsWith("\n"));
    JSON.parse(first); // valid JSON
  });

  it("Test 8 — existing shared content is carried over, never lost", async () => {
    const root = await makePreview({
      shared: {
        "units.json": JSON.stringify({
          feed: { dm: "%" },
          animal: { weight: "kg" },
        }),
      },
    });
    const { carried, rawParsed, exists } = await loadExistingCatalog(root);
    assert.equal(exists, true);
    assert.equal(carried.length, 0); // raw mirror form → no carried defs
    const extra = existingContentAsOccurrences(rawParsed, "shared/units.json");
    assert.equal(extra.length, 2);
    const defs = consolidateUnits(extra, carried);
    assert.deepEqual(verifyCatalog(defs, extra, carried), []);
    assert.ok(
      defs.some(
        (d) => d.key === "feed" && d.sources.some((s) => s.path === "$.feed"),
      ),
    );
  });

  it("carried catalog definitions keep their sources on re-consolidation", async () => {
    const carried: UnitDefinition[] = [
      {
        id: "def-001",
        key: "unit",
        value: "g/day",
        sources: [{ file: "old.json", path: "$.u" }],
      },
    ];
    const defs = consolidateUnits(
      [occ("unit", "g/day", "new.json", "$.v")],
      carried,
    );
    assert.equal(defs.length, 1);
    assert.deepEqual(defs[0]?.sources.map((s) => s.file).sort(), [
      "new.json",
      "old.json",
    ]);
    assert.deepEqual(
      verifyCatalog(defs, [occ("unit", "g/day", "new.json", "$.v")], carried),
      [],
    );
  });

  it("isCatalogForm distinguishes catalog output from raw tables", async () => {
    assert.equal(isCatalogForm({ definitions: [] }), true);
    assert.equal(
      isCatalogForm({ definitions: [{ value: 1, sources: [] }] }),
      true,
    );
    assert.equal(isCatalogForm({ feed: { dm: "%" } }), false);
    assert.equal(isCatalogForm({ definitions: [{ value: 1 }] }), false);
    assert.equal(isCatalogForm(null), false);
  });

  it("verifyCatalog reports lost occurrences and merges", async () => {
    const errors = verifyCatalog([], [occ("unit", "x", "a.json", "$.u")], []);
    assert.ok(errors.some((e) => /lost occurrence/.test(e)));
    const dupes: UnitDefinition[] = [
      {
        id: "def-001",
        key: "u",
        value: 1,
        sources: [{ file: "a", path: "$" }],
      },
      {
        id: "def-002",
        key: "u",
        value: 1,
        sources: [{ file: "b", path: "$" }],
      },
    ];
    assert.ok(
      verifyCatalog(dupes, [], []).some((e) => /accidental merge/.test(e)),
    );
  });
});
