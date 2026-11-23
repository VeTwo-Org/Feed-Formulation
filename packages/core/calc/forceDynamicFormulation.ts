/** * =============================================================================
 *  DYNAMIC LINEAR-PROGRAMMING DIET FORMULATION ENGINE (HiGHS)
 * =============================================================================
 *  Replaces the previous Multi-Pearson-Square heuristic with a true LP solve
 *  via the `highs` npm package (WASM build of the HiGHS C++ solver).
 *
 *  Install:  npm install highs
 *
 *  Design goals:
 *   - Zero hardcoded feed names, group counts, or species assumptions. Every
 *     decision variable is derived at runtime from `roughages`, `concentrates`
 *     and `minerals` (all arrays of { name, ratio? }, resolved against
 *     `feedDatabase`). Swap in a horse.json, a poultry.json, a ruminant.json —
 *     the model-builder loop doesn't change.
 *   - One continuous LP variable per feed (kg DM/day). HiGHS solves for all
 *     of them simultaneously, so there's no more "solve CP, then patch
 *     minerals, then rescale if we blew the DFI ceiling" multi-pass dance —
 *     the DFI ceiling, CP band, DE/Ca/P floors and any user ratio locks are
 *     just rows in one model, solved once, exactly.
 *   - `ratio` on a UserFeedInput still means "relative parts within its own
 *     group" (identical semantics to the old Pearson-Square engine), but is
 *     now enforced as a hard linear equality constraint instead of being
 *     baked into a pre-averaged composite feed.
 *   - Objective: minimize the deviation of achieved CP from the exact
 *     target weight `reqCP_kg` (via a pair of slack variables), which is
 *     the "minimize deviation from exact target weight" reading the CP
 *     requirement literally is (reqCP_kg is a target *weight*, in kg).
 *
 *  Nutrient convention (unchanged from the original engine): cp / ca / p on
 *  FeedData are "% of DM"; de is Mcal/kg DM. One consistent scale for
 *  roughage, concentrate, and mineral entries alike.
 * =============================================================================
 */

// -----------------------------------------------------------------------------
// 0. THIRD-PARTY TYPES — `highs` ships no official .d.ts. This is the minimal
//    shape of its solve() result that this module actually reads. Delete this
//    block if you already have @types/highs (or an equivalent) in your repo.
// -----------------------------------------------------------------------------

import { horseData } from "./speciesData";
// -----------------------------------------------------------------------------
// 1. DATA INTERFACES
// -----------------------------------------------------------------------------

// -----------------------------------------------------------------------------
// 5. MAIN — forceCalculateDietLP
// -----------------------------------------------------------------------------

/**
 * Orchestrates the full LP workflow:
 *
 *   1. Resolve the mineral list (explicit, or auto-detected from
 *      feedDatabase by type === "mineral") and build one LP variable per
 *      feed across roughages + concentrates + minerals.
 *   2. Choose the objective: minimize the deviation of achieved CP from
 *      the exact target weight (reqCP_kg) via slack variables.
 *   3. Build the CPLEX-LP-format model: exact DFI equality, CP band,
 *      DE/Ca/P floors, user ratio locks, per-variable bounds.
 *   4. Hand it to HiGHS, solve once — no iterative rescale/correction pass
 *      needed, since the DFI ceiling is a hard constraint from the start.
 *   5. Map the solved primal values back to feed names and render the
 *      CLI-table rows.
 */

import { formulate } from "./main";
import type {
  DietFormulationInput,
  DietFormulationResult,
  FeedDatabase,
} from "./types/Solver.types";

export async function forceCalculateDietLP(
  input: DietFormulationInput,
): Promise<DietFormulationResult> {
  return formulate(input, {
    mode: "force",
  });
}

// -----------------------------------------------------------------------------
// 6. EXAMPLE USAGE (generic — swap feedDatabase/animal for any species)
// -----------------------------------------------------------------------------

// feed data comes from the generated horse package (never hand-read JSON)
const feedDatabase: FeedDatabase = horseData.feeds ?? {};

// Run the example only when this file is executed directly
// (`tsx calc/forceDynamicFormulation.ts`) — never on import, since this
// module is also bundled as the published `./force` entry point.
const isDirectRun =
  process.argv[1]?.endsWith("forceDynamicFormulation.ts") ?? false;
if (isDirectRun) {
  (async () => {
    const result = await forceCalculateDietLP({
      species: "horse",

      feedDatabase,

      roughages: [
        { name: "Barley_Straw_Horse" },
        { name: "Alfalfa_Fresh_Late_Vegetation" },
      ],
      concentrates: [{ name: "Corn_Grain" }, { name: "Cotton_Seeds" }],

      animal: {
        totalIntakeKg: 16,
        reqCP_kg: 1.1,
        reqDE_mcal: 18,
        reqCa_g: 25,
        reqP_g: 12,
      },

      cpTolerancePct: 5,
    });

    console.table(result.rows);
    console.log(result.meta);
  })();
}

function prepareContext(input: DietFormulationInput) {
  throw new Error("Function not implemented.");
}
