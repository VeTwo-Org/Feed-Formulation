import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { generateAll, cleanGenerated } from "./generate";
import { checkGenerated } from "./check";

const meta = (id: string) =>
  JSON.stringify({ id, name: id, schemaVersion: 1, dataVersion: "1.0.0" });

async function makeTree(): Promise<{ root: string; out: string }> {
  const root = await mkdtemp(join(tmpdir(), "data-sync-"));
  await mkdir(join(root, "horse"), { recursive: true });
  await writeFile(join(root, "horse", "meta.json"), meta("horse"));
  await writeFile(
    join(root, "horse", "feeds.json"),
    JSON.stringify({ Corn_grain: { type: "energy", cp: 9.1 } }),
  );
  const out = await mkdtemp(join(tmpdir(), "data-sync-out-"));
  return { root, out };
}

describe("deterministic generation", () => {
  it("two builds of unchanged sources produce identical bytes", async () => {
    const { root, out } = await makeTree();
    await generateAll(root, out);
    const before = await readFile(join(out, "horse", "manifest.json"), "utf-8");
    await generateAll(root, out);
    const after = await readFile(join(out, "horse", "manifest.json"), "utf-8");
    assert.equal(before, after);
  });
});

describe("checkGenerated (stale detection)", () => {
  it("reports in-sync after a fresh build", async () => {
    const { root, out } = await makeTree();
    await generateAll(root, out);
    const { inSync, diffs } = await checkGenerated(root, out);
    assert.equal(inSync, true);
    assert.deepEqual(diffs, []);
  });

  it("detects stale output after a source change", async () => {
    const { root, out } = await makeTree();
    await generateAll(root, out);
    await writeFile(
      join(root, "horse", "feeds.json"),
      JSON.stringify({ Corn_grain: { type: "energy", cp: 9.2 } }),
    );
    const { inSync, diffs } = await checkGenerated(root, out);
    assert.equal(inSync, false);
    assert.ok(
      diffs.some((d) => d.kind === "changed" && d.file.endsWith("feeds.json")),
    );
  });

  it("detects missing generated output", async () => {
    const { root, out } = await makeTree();
    const { inSync, diffs } = await checkGenerated(root, join(out, "absent"));
    assert.equal(inSync, false);
    assert.ok(diffs.some((d) => d.kind === "missing"));
  });
});

describe("cleanGenerated", () => {
  it("removes generated datasets without touching source data", async () => {
    const { root, out } = await makeTree();
    await generateAll(root, out);
    await cleanGenerated(out);
    await assert.rejects(stat(join(out, "horse", "feeds.json")));
    // membership stub survives so workspace commands keep working
    await stat(join(out, "horse", "package.json"));
    // source intact
    const feeds = await readFile(join(root, "horse", "feeds.json"), "utf-8");
    assert.ok(feeds.includes("Corn_grain"));
  });
});
