import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ALL_DEFINITIONS } from "./generator/species";
import { DATA_DIR } from "./paths";
import { validateDataRoot } from "./validate";

const DEFINITION_IDS = ALL_DEFINITIONS.filter((def) => def.id !== "shared")
  .map((def) => def.id)
  .sort();

const requiredFilesFor = (id: string): string[] => {
  const def = ALL_DEFINITIONS.find((candidate) => candidate.id === id);
  assert.ok(def, `unknown test species ${id}`);
  return def.datasets
    .filter((dataset) => dataset.required && dataset.file !== "derived:feeds")
    .map((dataset) => dataset.file);
};

const validFeed = JSON.stringify({
  Corn_grain: { type: "energy", dm: 88, cp: 9.1 },
});

const validMineralLimits = JSON.stringify({
  calcium: { unit: "g/day", min: 20, max: 120, tolerancePercent: 5 },
  phosphorus: { unit: "g/day", min: 12, max: 80, tolerancePercent: 5 },
});

function minimalContent(file: string): string {
  if (file === "feeds.json") return validFeed;
  if (file === "feed-constraints.json") return "{}";
  if (file === "requirements.json") return "{}";
  if (file === "mineral-requirements.json") return "{}";
  if (file === "minerals-limits.json") return validMineralLimits;
  if (file === "units.json" || file === "feed-units.json") {
    return JSON.stringify({ feed: { dm: "%" } });
  }
  if (file.endsWith("-unit.json")) return "{}";
  return "{}"; // consumption, dry-matter-basis, milk-production, lactation, etc.
}

async function writeMinimalSpecies(root: string, id: string): Promise<void> {
  const def = ALL_DEFINITIONS.find((candidate) => candidate.id === id);
  assert.ok(def, `unknown test species ${id}`);
  const required = requiredFilesFor(id);
  const files: Record<string, string> = {
    "meta.json": JSON.stringify({
      id,
      name: def.displayName,
      schemaVersion: 1,
      dataVersion: "1.0.0",
      requiredDatasets: required.map((file) => file.replace(/\.json$/, "")),
    }),
  };
  for (const file of required) files[file] = minimalContent(file);

  await mkdir(join(root, id), { recursive: true });
  for (const [file, content] of Object.entries(files)) {
    await writeFile(join(root, id, file), content);
  }
}

async function writeMinimalShared(root: string): Promise<void> {
  await mkdir(join(root, "shared"), { recursive: true });
  await writeFile(
    join(root, "shared/units.json"),
    minimalContent("units.json"),
  );
  await writeFile(
    join(root, "shared/feed-units.json"),
    minimalContent("feed-units.json"),
  );
  await writeFile(
    join(root, "shared/feeds.json"),
    minimalContent("feeds.json"),
  );
}

async function makeFullRoot(
  overrides: Record<string, Record<string, string>> = {},
  missing: string[] = [],
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "data-validate-"));
  for (const def of ALL_DEFINITIONS) {
    if (def.id === "shared") continue;
    await writeMinimalSpecies(root, def.id);
  }
  await writeMinimalShared(root);

  for (const file of missing) {
    await rm(join(root, file), { force: true });
  }
  for (const [dir, files] of Object.entries(overrides)) {
    await mkdir(join(root, dir), { recursive: true });
    for (const [file, content] of Object.entries(files)) {
      await writeFile(join(root, dir, file), content);
    }
  }
  return root;
}

describe("validateDataRoot", () => {
  it("accepts a minimal valid full tree, including explicitly empty feeds", async () => {
    const root = await makeFullRoot({
      poultry: { "feeds.json": "{}" },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, true);
    assert.deepEqual(result.issues, []);
    assert.deepEqual(result.species, DEFINITION_IDS);
  });

  it("accepts the canonical data tree", async () => {
    const result = await validateDataRoot(DATA_DIR);
    assert.equal(result.ok, true);
    assert.deepEqual(result.species, DEFINITION_IDS);
    assert.ok(!result.species.includes("shared"));
  });

  it("rejects zero-byte files", async () => {
    const root = await makeFullRoot({
      horse: { "feeds.json": "" },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    assert.ok(
      result.issues.some(
        (issue) => issue.species === "horse" && /empty/.test(issue.reason),
      ),
    );
  });

  it("rejects invalid JSON and duplicate ids", async () => {
    const root = await makeFullRoot({
      horse: { "feeds.json": "{oops" },
      poultry: {
        "feeds.json":
          '{"Corn": {"type": "energy"}, "Corn": {"type": "energy"}}',
      },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    const bySpecies = (id: string) =>
      result.issues.filter((issue) => issue.species === id);
    assert.ok(
      bySpecies("horse").some((issue) => /invalid JSON/.test(issue.reason)),
    );
    assert.ok(
      bySpecies("poultry").some((issue) => /duplicate id/.test(issue.reason)),
    );
  });

  it("rejects negative nutrient values", async () => {
    const root = await makeFullRoot({
      horse: { "feeds.json": '{"Corn": {"type": "energy", "cp": -2}}' },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    assert.ok(
      result.issues.some(
        (issue) => issue.species === "horse" && /cp/.test(issue.reason),
      ),
    );
  });

  it("rejects unknown dataset files and missing required datasets", async () => {
    const root = await makeFullRoot({ horse: { "diets.json": "{}" } }, [
      "horse/requirements.json",
    ]);
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    assert.ok(
      result.issues.some((issue) =>
        /unsupported dataset `diets\.json`/.test(issue.reason),
      ),
    );
    assert.ok(
      result.issues.some((issue) =>
        /required dataset `requirements\.json`.*missing/.test(issue.reason),
      ),
    );
  });

  it("error entries carry species, file, path and reason", async () => {
    const root = await makeFullRoot({
      horse: {
        "feeds.json": JSON.stringify({ Corn: { cp: 1 } }),
      },
    });
    const result = await validateDataRoot(root);
    assert.equal(result.ok, false);
    const issue = result.issues.find(
      (candidate) =>
        candidate.species === "horse" &&
        candidate.file.endsWith("feeds.json") &&
        candidate.path.length > 0 &&
        candidate.reason.length > 0,
    );
    assert.ok(issue);
  });
});
