import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateDataRoot } from "./validate";

async function makeRoot(
  layout: Record<string, Record<string, string>>,
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "data-validate-"));
  for (const [dir, files] of Object.entries(layout)) {
    if (dir === ".") {
      for (const [file, content] of Object.entries(files)) {
        await writeFile(join(root, file), content);
      }
      continue;
    }
    await mkdir(join(root, dir), { recursive: true });
    for (const [file, content] of Object.entries(files)) {
      await writeFile(join(root, dir, file), content);
    }
  }
  return root;
}

const meta = (id: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    id,
    name: id,
    schemaVersion: 1,
    dataVersion: "1.0.0",
    ...extra,
  });

const feeds = JSON.stringify({
  Corn_grain: { type: "energy", dm: 88, cp: 9.1 },
});

describe("validateDataRoot", () => {
  it("accepts a minimal valid tree, including explicitly empty feeds", async () => {
    const root = await makeRoot({
      horse: {
        "meta.json": meta("horse", { requiredDatasets: ["feeds"] }),
        "feeds.json": feeds,
      },
      poultry: { "meta.json": meta("poultry"), "feeds.json": "{}" },
      _shared: { "units.json": JSON.stringify({ feed: { dm: "%" } }) },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, true);
    assert.deepEqual(result.issues, []);
    assert.deepEqual(result.species, ["horse", "poultry"]);
  });

  it("rejects zero-byte files", async () => {
    const root = await makeRoot({
      horse: { "meta.json": meta("horse"), "feeds.json": "" },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    assert.ok(result.issues.some((i) => /empty/.test(i.reason)));
  });

  it("rejects invalid JSON, duplicate ids and bad nutrients", async () => {
    const root = await makeRoot({
      broken: { "meta.json": meta("broken"), "feeds.json": "{oops" },
      dup: {
        "meta.json": meta("dup"),
        "feeds.json":
          '{"Corn": {"type": "energy"}, "Corn": {"type": "energy"}}',
      },
      badnut: {
        "meta.json": meta("badnut"),
        "feeds.json": '{"Corn": {"type": "energy", "cp": -2}}',
      },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    const bySpecies = (s: string) =>
      result.issues.filter((i) => i.species === s);
    assert.ok(bySpecies("broken").some((i) => /invalid JSON/.test(i.reason)));
    assert.ok(bySpecies("dup").some((i) => /duplicate id/.test(i.reason)));
    assert.ok(bySpecies("badnut").length > 0);
  });

  it("rejects unknown dataset files and missing required datasets", async () => {
    const root = await makeRoot({
      horse: {
        "meta.json": meta("horse", {
          requiredDatasets: ["feeds", "requirements"],
        }),
        "feeds.json": feeds,
        "diets.json": "{}",
      },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    assert.ok(
      result.issues.some((i) =>
        /unsupported dataset `diets\.json`/.test(i.reason),
      ),
    );
    assert.ok(
      result.issues.some((i) =>
        /required dataset `requirements\.json`.*missing/.test(i.reason),
      ),
    );
  });

  it("error entries carry species, file, path and reason", async () => {
    const root = await makeRoot({
      horse: {
        "meta.json": meta("horse"),
        "feeds.json": '{"Corn": {"cp": 1}}',
      },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    const issue = result.issues[0];
    assert.ok(issue);
    assert.equal(issue.species, "horse");
    assert.ok(issue.file.endsWith("feeds.json"));
    assert.ok(issue.path.length > 0);
    assert.ok(issue.reason.length > 0);
  });
});
