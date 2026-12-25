import { describe, expect, it } from "vitest";

import { forceCalculateDietLP } from "../calc/forceDynamicFormulation";
import { horseData } from "../calc/speciesData";

// Feed composition comes from the generated horse data package
// (`generated/horse` ← `pnpm data:build`), never from hand-read JSON.
const feedDatabase = horseData.feeds;

describe("formulation engine (force mode)", () => {
  it("finds an optimal horse ration for a feasible input", async () => {
    if (!feedDatabase)
      throw new Error("horse feeds missing from generated data");
    const result = await forceCalculateDietLP({
      species: "horse",

      feedDatabase,

      roughages: [
        {
          name: "barley_straw_horse",
        },
        {
          name: "alfalfa_fresh_late_vegetation",
        },
      ],

      concentrates: [
        {
          name: "corn_grain",
        },
        {
          name: "cotton_seeds",
        },
      ],

      animal: {
        totalIntakeKg: 12,

        reqCP_kg: 1.0,

        reqDE_mcal: 17.5,

        reqCa_g: 35,

        reqP_g: 15,
      },

      cpTolerancePct: 5,
    });

    expect(result.status).toMatch(/optimal/i);
    expect(result.rows.length).toBeGreaterThan(0);
    expect(result.totals.dm_kg).toBeCloseTo(12, 1);
    expect(result.totals.de_mcal).toBeCloseTo(17.5, 1);
    expect(result.feedAmounts["barley_straw_horse"] ?? 0).toBeGreaterThan(0);
  }, 60_000);
});
