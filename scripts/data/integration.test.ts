import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { RequirementsDatasetSchema } from "./schema";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const HORSE_FEEDS = join(
  REPO_ROOT,
  "packages",
  "feed-data-horse",
  "feeds.json",
);

/**
 * Integration: the real generated packages are consumable.
 * Requires `pnpm data:generate` to have run (CI runs generate before test).
 */
describe("generated species packages (integration)", () => {
  it("generated horse feeds are consumable and non-empty", async () => {
    await stat(HORSE_FEEDS).catch(() => {
      throw new Error(
        "generated output missing — run `pnpm data:generate` first",
      );
    });
    const { default: feeds } =
      await import("../../packages/feed-data-horse/feeds.json");
    assert.ok(feeds && typeof feeds === "object");
    assert.ok("barley_straw_horse" in (feeds as Record<string, unknown>));
    assert.ok("corn_grain" in (feeds as Record<string, unknown>));
  });

  it("a second species package (sheep requirements) is consumable and schema-valid", async () => {
    const { default: requirements } =
      await import("../../packages/feed-data-sheep/requirements.json");
    const result = RequirementsDatasetSchema.safeParse(requirements);
    assert.equal(result.success, true);
    assert.ok(Object.keys(requirements as object).length > 0);
  });

  it("generated horse minerals match the MineralLimits contract", async () => {
    const { MineralLimitsDatasetSchema } = await import("./schema");
    const { default: minerals } =
      await import("../../packages/feed-data-horse/minerals.json");
    assert.equal(MineralLimitsDatasetSchema.safeParse(minerals).success, true);
  });

  it("core formulates an optimal ration from generated horse data", async () => {
    const { formulate } = await import("../../packages/core/calc/main.ts");
    const { default: feeds } =
      await import("../../packages/feed-data-horse/feeds.json");
    const result = await formulate(
      {
        species: "horse",
        feedDatabase: feeds as never,
        roughages: [
          { name: "barley_straw_horse" },
          { name: "alfalfa_fresh_late_vegetation" },
        ],
        concentrates: [{ name: "corn_grain" }, { name: "cotton_seeds" }],
        animal: {
          totalIntakeKg: 12,
          reqCP_kg: 1.0,
          reqDE_mcal: 17.5,
          reqCa_g: 35,
          reqP_g: 15,
        },
        cpTolerancePct: 5,
      },
      { mode: "force" },
    );
    assert.match(result.status, /optimal/i);
    assert.ok(result.totals.dm_kg > 0);
    assert.ok(
      Math.abs(result.totals.de_mcal - 17.5) < 0.5,
      `DE ${result.totals.de_mcal} should be near 17.5`,
    );
  });
});
