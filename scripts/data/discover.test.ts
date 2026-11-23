import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { discoverSpecies } from "./discover";

async function makeRoot(
  layout: Record<string, Record<string, string>>,
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "data-discover-"));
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

describe("discoverSpecies", () => {
  it("discovers valid species sorted, ignoring _shared and schema dirs", async () => {
    const root = await makeRoot({
      sheep: { "meta.json": meta("sheep") },
      horse: { "meta.json": meta("horse") },
      _shared: { "units.json": "{}" },
      schema: { "note.json": "{}" },
    });
    const { entries, issues } = await discoverSpecies(root);
    assert.deepEqual(
      entries.map((e) => e.id),
      ["horse", "sheep"],
    );
    assert.deepEqual(issues, []);
  });

  it("reports directories with missing meta.json", async () => {
    const root = await makeRoot({ goat: { "feeds.json": "{}" } });
    const { entries, issues } = await discoverSpecies(root);
    assert.deepEqual(entries, []);
    assert.equal(issues.length, 1);
    assert.match(issues[0]?.reason ?? "", /missing meta\.json/);
  });

  it("reports invalid metadata and id/directory mismatches", async () => {
    const root = await makeRoot({
      bad: { "meta.json": JSON.stringify({ id: "bad" }) },
      mismatch: { "meta.json": meta("other") },
    });
    const { entries, issues } = await discoverSpecies(root);
    assert.deepEqual(entries, []);
    assert.ok(issues.length >= 2);
    assert.ok(
      issues.some(
        (i) => i.species === "mismatch" && /match directory/.test(i.reason),
      ),
    );
  });
});
