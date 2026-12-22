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
import type { DietFormulationInput, DietFormulationResult } from "./types/Solver.types";
export declare function forceCalculateDietLP(input: DietFormulationInput): Promise<DietFormulationResult>;
//# sourceMappingURL=forceDynamicFormulation.d.ts.map