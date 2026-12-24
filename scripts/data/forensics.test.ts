import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { scanTree } from "./forensics-scan";
import {
  canonicalize,
  contentHash,
  diffJson,
  findExactFileDuplicates,
  findNestedDuplication,
  findRecordOverlaps,
  isFeedMap,
  normalizeId,
} from "./forensics-duplicates";
import { classifyAll, findCleanupIssues } from "./forensics-classify";
import { compareProvenance } from "./forensics-provenance";
import { planTransformations, previewDestination } from "./forensics-plan";
import { analyzeData } from "./forensics-analyze";

async function makeTree(
  layout: Record<string, Record<string, string>>,
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "forensics-"));
  for (const [dir, files] of Object.entries(layout)) {
    await mkdir(join(root, dir), { recursive: true });
    for (const [file, content] of Object.entries(files)) {
      await writeFile(join(root, dir, file), content);
    }
  }
  return root;
}

const meta = (id: string) =>
  JSON.stringify({ id, name: id, schemaVersion: 1, dataVersion: "1.0.0" });

describe("forensics-scan (discovery + JSON analysis)", () => {
  it("discovers files recursively with shape metadata", async () => {
    const root = await makeTree({
      horse: {
        "meta.json": meta("horse"),
        "feeds.json": JSON.stringify({ corn: { type: "energy", cp: 9 } }),
      },
      "horse/nested": { "extra.json": "[1,2]" },
      _shared: { "units.json": JSON.stringify({ dm: "%" }) },
    });
    const scan = await scanTree(root);
    assert.deepEqual(
      scan.files.map((f) => f.path),
      [
        "_shared/units.json",
        "horse/feeds.json",
        "horse/meta.json",
        "horse/nested/extra.json",
      ],
    );
    const feeds = scan.files.find((f) => f.path === "horse/feeds.json")!;
    assert.equal(feeds.jsonValid, true);
    assert.equal(feeds.topType, "object");
    assert.equal(feeds.recordCount, 1);
    assert.deepEqual(scan.dirs.sort(), ["_shared", "horse", "horse/nested"]);
  });

  it("classifies zero-byte, invalid, empty-object and empty-array files", async () => {
    const root = await makeTree({
      s: {
        "meta.json": meta("s"),
        "zero.json": "",
        "broken.json": "{oops",
        "empty-obj.json": "{}",
        "empty-arr.json": "[]",
        "doc.md": "# notes",
      },
    });
    const scan = await scanTree(root);
    const byPath = (p: string) => scan.files.find((f) => f.path === `s/${p}`)!;
    assert.equal(byPath("zero.json").zeroByte, true);
    assert.equal(byPath("zero.json").jsonValid, false);
    assert.equal(byPath("broken.json").jsonValid, false);
    assert.ok((byPath("broken.json").jsonError ?? "").length > 0);
    assert.equal(byPath("empty-obj.json").empty, true);
    assert.equal(byPath("empty-obj.json").jsonValid, true);
    assert.equal(byPath("empty-arr.json").topType, "array");
    assert.equal(byPath("doc.md").json, false);
    assert.equal(byPath("doc.md").topType, "non-json");
  });
});

describe("forensics-duplicates", () => {
  it("detects exact duplicates despite formatting differences", () => {
    const dups = findExactFileDuplicates(
      new Map([
        ["a.json", { x: 1, y: [1, 2] }],
        ["b.json", { y: [1, 2], x: 1 }],
        ["c.json", { x: 2 }],
      ]),
    );
    assert.equal(dups.length, 1);
    assert.deepEqual(dups[0]?.files, ["a.json", "b.json"]);
  });

  it("canonicalize is key-order insensitive; contentHash is stable", () => {
    assert.equal(
      canonicalize({ b: 1, a: { d: 4, c: 3 } }),
      canonicalize({ a: { c: 3, d: 4 }, b: 1 }),
    );
    assert.equal(contentHash({ a: 1 }), contentHash({ a: 1 }));
  });

  it("detects exact and probable record overlaps, skips unrelated", async () => {
    const maps = new Map([
      [
        "f1.json",
        {
          corn: { type: "energy", cp: 9 },
          Oats: { type: "energy", cp: 12 },
        },
      ],
      [
        "f2.json",
        {
          corn: { type: "energy", cp: 9 },
          Oats: { type: "energy", cp: 13 },
          barley: { type: "roughage", cp: 11 },
        },
      ],
    ]);
    const overlaps = findRecordOverlaps(maps);
    const byKey = (k: string) => overlaps.find((o) => o.keyA === k)!;
    assert.equal(byKey("corn").verdict, "exact duplicate");
    assert.equal(byKey("Oats").verdict, "probable duplicate");
    assert.deepEqual(byKey("Oats").differingFields, ["cp"]);
    assert.equal(
      overlaps.some((o) => o.keyA === "barley"),
      false,
    );
  });

  it("detects nested species wrappers", () => {
    const nested = findNestedDuplication(
      new Map([["_source/limits.json", { species: { horse: {} } }]]),
    );
    assert.equal(nested.length, 1);
    assert.equal(nested[0]?.keyPath, "species");
  });

  it("diffJson reports added/removed/changed paths", () => {
    const diffs = diffJson(
      { a: 1, b: 2, c: { x: 1 } },
      { a: 1, c: { x: 2 }, d: 3 },
    );
    const kinds = new Map(diffs.map((d) => [d.path, d.kind]));
    assert.equal(kinds.get("b"), "removed");
    assert.equal(kinds.get("d"), "added");
    assert.equal(kinds.get("c.x"), "changed");
    assert.equal(diffJson({ a: 1 }, { a: 1 }).length, 0);
  });

  it("isFeedMap and normalizeId behave", () => {
    assert.equal(isFeedMap({ corn: { type: "energy" } }), true);
    assert.equal(isFeedMap({ corn: { type: ["a", "b"] } }), true);
    assert.equal(isFeedMap({ corn: { cp: 9 } }), false);
    assert.equal(isFeedMap({}), false);
    assert.equal(normalizeId("barley_straw"), "barleystraw");
  });
});

describe("forensics-classify", () => {
  it("classifies species-specific, shared, provenance and documentation", async () => {
    const root = await makeTree({
      horse: {
        "meta.json": meta("horse"),
        "feeds.json": JSON.stringify({ corn: { type: "energy" } }),
      },
      _shared: { "units.json": JSON.stringify({ dm: "%" }) },
      _source: { "old.json": JSON.stringify({ a: 1 }) },
    });
    const scan = await scanTree(root);
    const parsed = new Map<string, unknown>();
    for (const f of scan.files) {
      if (f.jsonValid) {
        parsed.set(
          f.path,
          JSON.parse(await readFile(join(root, f.path), "utf-8")),
        );
      }
    }
    const { classifications } = await classifyAll({
      repoRoot: root,
      files: scan.files,
      parsed,
    });
    const byPath = (p: string) => classifications.find((c) => c.path === p)!;
    assert.equal(byPath("horse/feeds.json").ownership, "species-specific");
    assert.equal(byPath("horse/feeds.json").species, "horse");
    assert.equal(byPath("_shared/units.json").ownership, "shared");
    assert.equal(byPath("_source/old.json").ownership, "provenance");
  });

  it("marks shared files with species content as partially-shared", async () => {
    const root = await makeTree({
      _shared: {
        "general.json": JSON.stringify({ poultryMe: 3000, dm: "%" }),
      },
    });
    const scan = await scanTree(root);
    const parsed = new Map<string, unknown>();
    for (const f of scan.files) {
      if (f.jsonValid) {
        parsed.set(
          f.path,
          JSON.parse(await readFile(join(root, f.path), "utf-8")),
        );
      }
    }
    const { classifications } = await classifyAll({
      repoRoot: root,
      files: scan.files,
      parsed,
    });
    assert.equal(classifications[0]?.ownership, "partially-shared");
  });

  it("flags zero-byte, mixed-content and typo-like keys without touching values", async () => {
    const root = await makeTree({
      horse: {
        "meta.json": meta("horse"),
        "req.json": JSON.stringify({
          requirements: { a: 1 },
          minerals: { b: 2 },
          units: { c: "x" },
          ranges: { d: 3 },
          unites: { e: 4 },
        }),
      },
    });
    const scan = await scanTree(root);
    const parsed = new Map<string, unknown>([
      [
        "horse/req.json",
        JSON.parse(await readFile(join(root, "horse/req.json"), "utf-8")),
      ],
    ]);
    const findings = findCleanupIssues(scan.files, parsed);
    assert.ok(findings.some((f) => f.issue === "mixed concepts in one file"));
    assert.ok(
      findings.some(
        (f) => f.detail.includes("unites") && f.detail.includes("units"),
      ),
    );
  });
});

describe("forensics-plan", () => {
  it("mirrors confirmed files and defers everything semantic to review", async () => {
    const { planTransformations } = await import("./forensics-plan");
    const map = planTransformations(
      [
        {
          path: "horse/feeds.json",
          ownership: "species-specific",
          species: "horse",
          reasons: [],
        },
        { path: "_shared/units.json", ownership: "shared", reasons: [] },
        { path: "_source/old.json", ownership: "provenance", reasons: [] },
        {
          path: "mystery/x.json",
          ownership: "unclear",
          reasons: ["unknown scope"],
        },
      ],
      [],
      [],
      [],
    );
    assert.deepEqual(map.moves, []);
    assert.deepEqual(map.merges, []);
    assert.deepEqual(map.deduplications, []);
    assert.deepEqual(map.renames, []);
    assert.equal(map.unchanged.length, 2); // species mirror + provenance retained
    assert.equal(map.sharedData.length, 1);
    assert.equal(map.reviewRequired.length, 1);
    const { previewDestination } = await import("./forensics-plan");
    const mirror = map.unchanged.find(
      (e) => e.source === "data/horse/feeds.json",
    )!;
    assert.equal(previewDestination(mirror), "proposed/horse/feeds.json");
  });
});

describe("forensics-provenance", () => {
  it("compares snapshots against live counterparts", async () => {
    const { compareProvenance } = await import("./forensics-provenance");
    const entries = compareProvenance(
      new Map([
        ["_source/dairy.json", { requirements: { a: 1 } }],
        ["dairy/requirements.json", { requirements: { a: 1 } }],
        ["_source/heifer.json", { requirements: { w: 100 } }],
        [
          "beef/requirements.json",
          { heifer: { requirements: { w: 100 } }, steer: {} },
        ],
      ]),
    );
    const bySource = (s: string) => entries.find((e) => e.source === s)!;
    assert.equal(bySource("_source/dairy.json").status, "identical");
    assert.equal(bySource("_source/heifer.json").status, "restructured");
    assert.equal(bySource("_source/heifer.json").diffs.length, 0);
  });
});

describe("forensics-analyze (safety + determinism)", () => {
  async function fixture(): Promise<{ input: string; output: string }> {
    const base = await makeTree({
      input: {},
      output: {},
    });
    const input = join(base, "input");
    await mkdir(join(input, "horse"), { recursive: true });
    await writeFile(join(input, "horse", "meta.json"), meta("horse"));
    await writeFile(
      join(input, "horse", "feeds.json"),
      JSON.stringify({ corn: { type: "energy", cp: 9 } }),
    );
    return { input, output: join(base, "output") };
  }

  async function hashes(dir: string): Promise<string> {
    const { readdir, readFile: rf, stat } = await import("node:fs/promises");
    const out: string[] = [];
    async function walk(d: string, prefix: string): Promise<void> {
      for (const e of await readdir(d, { withFileTypes: true })) {
        const abs = join(d, e.name);
        const rel = prefix ? `${prefix}/${e.name}` : e.name;
        if (e.isDirectory()) await walk(abs, rel);
        else if (e.isFile()) {
          const { createHash } = await import("node:crypto");
          const st = await stat(abs);
          out.push(
            `${rel}:${st.size}:${createHash("sha256")
              .update(await rf(abs))
              .digest("hex")}`,
          );
        }
      }
    }
    await walk(dir, "");
    return out.sort().join("\n");
  }

  it("leaves input byte-identical and refuses output inside input", async () => {
    const { input, output } = await fixture();
    const before = await hashes(input);
    await analyzeData(input, output);
    assert.equal(await hashes(input), before);
    await assert.rejects(analyzeData(input, join(input, "nested")));
    await assert.rejects(analyzeData(input, input));
  });

  it("is deterministic across runs", async () => {
    const { input, output } = await fixture();
    await analyzeData(input, output);
    const first = await readFile(join(output, "report.json"), "utf-8");
    const firstMap = await readFile(
      join(output, "transformation-map.json"),
      "utf-8",
    );
    await analyzeData(input, output);
    assert.equal(await readFile(join(output, "report.json"), "utf-8"), first);
    assert.equal(
      await readFile(join(output, "transformation-map.json"), "utf-8"),
      firstMap,
    );
  });
});

describe("uniform species categories (preview-only fills)", () => {
  async function uniformFixture(): Promise<{
    root: string;
    parsed: Map<string, unknown>;
  }> {
    const root = await makeTree({
      horse: {
        "meta.json": meta("horse"),
        "feeds.json": JSON.stringify({ corn: { type: "energy" } }),
        "requirements.json": JSON.stringify({ req: 1 }),
        "minerals.json": JSON.stringify({ calcium: { min: 1 } }),
      },
      sheep: {
        "meta.json": meta("sheep"),
        "requirements.json": JSON.stringify({ req: 2 }),
      },
      _shared: {
        "general-feeds.json": JSON.stringify({
          feedStuff: { Oats: { type: "energy" }, barley: { type: "energy" } },
          units: { cp: "%" },
        }),
      },
    });
    const scan = await scanTree(root);
    const parsed = new Map<string, unknown>();
    for (const f of scan.files) {
      if (f.jsonValid) {
        parsed.set(
          f.path,
          JSON.parse(await readFile(join(root, f.path), "utf-8")),
        );
      }
    }
    return { root, parsed };
  }

  it("copies the shared catalog for missing feeds, placeholders otherwise", async () => {
    const { planUniformCategories, materializeUniformEntry } =
      await import("./forensics-plan");
    const scan = await scanTree((await uniformFixture()).root);
    const { parsed } = await uniformFixture();
    const { classifications } = await classifyAll({
      repoRoot: "/tmp",
      files: scan.files,
      parsed,
    });
    const { copies, placeholders } = planUniformCategories(
      classifications,
      parsed,
    );
    // sheep lacks feeds → copy; lacks minerals → placeholder; horse complete → none
    assert.equal(copies.length, 1);
    assert.equal(copies[0]?.destination, "data/proposed/sheep/feeds.json");
    assert.equal(copies[0]?.sharedSubtree, "feedStuff");
    assert.equal(copies[0]?.recordsAffected, 2);
    assert.deepEqual(
      placeholders.map((p) => p.destination),
      ["data/proposed/sheep/minerals.json"],
    );
    // materialized copy equals the shared feedStuff subtree, byte-stable
    const content = materializeUniformEntry(copies[0]!, parsed);
    assert.equal(
      content,
      `${JSON.stringify({ Oats: { type: "energy" }, barley: { type: "energy" } }, null, 2)}\n`,
    );
    assert.equal(materializeUniformEntry(placeholders[0]!, parsed), "{}\n");
  });

  it("falls back to placeholders when no shared catalog exists", async () => {
    const { planUniformCategories } = await import("./forensics-plan");
    const root = await makeTree({
      sheep: {
        "meta.json": meta("sheep"),
        "requirements.json": JSON.stringify({ req: 2 }),
      },
    });
    const scan = await scanTree(root);
    const parsed = new Map<string, unknown>();
    for (const f of scan.files) {
      if (f.jsonValid) {
        parsed.set(
          f.path,
          JSON.parse(await readFile(join(root, f.path), "utf-8")),
        );
      }
    }
    const { classifications } = await classifyAll({
      repoRoot: "/tmp",
      files: scan.files,
      parsed,
    });
    const { copies, placeholders } = planUniformCategories(
      classifications,
      parsed,
    );
    assert.equal(copies.length, 0);
    assert.deepEqual(placeholders.map((p) => p.destination).sort(), [
      "data/proposed/sheep/feeds.json",
      "data/proposed/sheep/minerals.json",
    ]);
  });

  it("analyzeData materializes uniform files deterministically without touching input", async () => {
    const { root: base } = await (async () => {
      const b = await makeTree({ input: {}, output: {} });
      return { root: b };
    })();
    const input = join(base, "input");
    await mkdir(join(input, "sheep"), { recursive: true });
    await mkdir(join(input, "_shared"), { recursive: true });
    await writeFile(join(input, "sheep", "meta.json"), meta("sheep"));
    await writeFile(
      join(input, "sheep", "requirements.json"),
      JSON.stringify({ req: 2 }),
    );
    await writeFile(
      join(input, "_shared", "general-feeds.json"),
      JSON.stringify({ feedStuff: { Oats: { type: "energy" } }, units: {} }),
    );
    const output = join(base, "output");

    const { analyzeData: run } = await import("./forensics-analyze");
    const before = await (async () => {
      const { readdir, readFile: rf, stat } = await import("node:fs/promises");
      const { createHash } = await import("node:crypto");
      const out: string[] = [];
      async function walk(d: string, prefix: string): Promise<void> {
        for (const e of await readdir(d, { withFileTypes: true })) {
          const abs = join(d, e.name);
          const rel = prefix ? `${prefix}/${e.name}` : e.name;
          if (e.isDirectory()) await walk(abs, rel);
          else {
            const st = await stat(abs);
            out.push(
              `${rel}:${st.size}:${createHash("sha256")
                .update(await rf(abs))
                .digest("hex")}`,
            );
          }
        }
      }
      await walk(input, "");
      return out.sort().join("\n");
    })();

    const { report } = await run(input, output);
    assert.equal(report.counts.uniformCopies, 1);
    assert.equal(report.counts.uniformPlaceholders, 1);
    const copied = JSON.parse(
      await readFile(join(output, "proposed", "sheep", "feeds.json"), "utf-8"),
    );
    assert.deepEqual(copied, { Oats: { type: "energy" } });
    assert.equal(
      await readFile(
        join(output, "proposed", "sheep", "minerals.json"),
        "utf-8",
      ),
      "{}\n",
    );
    // input untouched
    const {
      readdir,
      readFile: rf2,
      stat: st2,
    } = await import("node:fs/promises");
    const { createHash: ch } = await import("node:crypto");
    const after: string[] = [];
    async function walk2(d: string, prefix: string): Promise<void> {
      for (const e of await readdir(d, { withFileTypes: true })) {
        const abs = join(d, e.name);
        const rel = prefix ? `${prefix}/${e.name}` : e.name;
        if (e.isDirectory()) await walk2(abs, rel);
        else {
          const st = await st2(abs);
          after.push(
            `${rel}:${st.size}:${ch("sha256")
              .update(await rf2(abs))
              .digest("hex")}`,
          );
        }
      }
    }
    await walk2(input, "");
    assert.equal(after.sort().join("\n"), before);
    // determinism: second run, same bytes
    const firstMap = await readFile(
      join(output, "transformation-map.json"),
      "utf-8",
    );
    await run(input, output);
    assert.equal(
      await readFile(join(output, "transformation-map.json"), "utf-8"),
      firstMap,
    );
  });
});
