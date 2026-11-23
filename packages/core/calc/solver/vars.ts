// ============================================================================
// Variable Collection Layer
// ----------------------------------------------------------------------------
// This module converts the user-selected feed list into the internal variable
// representation used by the LP Solver.
//
// Responsibilities
// ----------------
// • Validate that every selected feed exists in the feed database.
// • Validate basic user input.
// • Generate solver variable names (f0, f1, f2 ...).
// • Attach nutritional information to every variable.
// • Preserve user constraints such as:
//      - ratio
//      - minKg
//      - maxKg
//
// This module DOES NOT:
//
// • Build LP equations.
// • Calculate nutrients.
// • Solve optimization.
// • Validate nutritional feasibility.
//
// It only prepares solver variables.
//
// Pipeline
//
// User Input
//      ↓
// collectVars()
//      ↓
// VarEntry[]
//      ↓
// LP Builder
// ============================================================================

import type {
  FeedDatabase,
  UserFeedInput,
  VarEntry,
} from "../types/Solver.types";

/**
 * ============================================================================
 * collectVars()
 * ============================================================================
 *
 * Arabic
 * -------
 *
 * تحول قائمة الأعلاف التى اختارها المستخدم إلى متغيرات Solver داخلية.
 *
 * المستخدم يفكر بهذه الصورة:
 *
 * Corn
 * Soybean
 * Hay
 *
 * لكن الـ Solver يعمل بهذه الصورة:
 *
 * f0
 * f1
 * f2
 *
 * لذلك تقوم هذه الدالة بإنشاء Variable لكل Feed وربطه
 * ببياناته الغذائية الموجودة داخل Feed Database.
 *
 * كما تقوم أيضاً بالتحقق من صحة البيانات الأساسية مثل:
 *
 * • وجود الـ Feed داخل قاعدة البيانات.
 * • عدم وجود Ratio سالب.
 * • الاحتفاظ بقيود المستخدم (minKg / maxKg / ratio).
 *
 *
 * English
 * --------
 *
 * Converts user-selected feeds into internal solver variables.
 *
 * Users work with feed names:
 *
 * Corn
 * Soybean
 * Hay
 *
 * The LP solver works with mathematical variables:
 *
 * f0
 * f1
 * f2
 *
 * This function creates one solver variable for every selected feed and
 * attaches the corresponding nutrient information from the feed database.
 *
 * It also performs basic validation:
 *
 * • Feed exists.
 * • Ratio is not negative.
 * • Preserves user constraints.
 *
 *
 * Inputs
 * ------
 *
 * feedDatabase
 * Master feed database.
 *
 * roughages
 * Roughage feeds selected by the user.
 *
 * concentrates
 * Concentrate feeds selected by the user.
 *
 * minerals
 * Mineral feeds selected by the user.
 *
 *
 * Returns
 * -------
 *
 * VarEntry[]
 *
 * Each element represents one LP decision variable.
 *
 * Example:
 *
 * {
 *   varName: "f0",
 *   feedName: "Corn_Grain",
 *   group: "concentrate",
 *   fd: ...
 * }
 * ============================================================================
 */

export function collectVars(
  feedDatabase: FeedDatabase,
  roughages: UserFeedInput[],
  concentrates: UserFeedInput[],
  minerals: UserFeedInput[],
): VarEntry[] {
  const vars: VarEntry[] = [];
  let idx = 0;

  /**
   * Processes one feed group and converts every selected feed into
   * an internal LP variable.
   *
   * Arabic:
   * يعالج مجموعة واحدة من الأعلاف (Roughage أو Concentrate أو Mineral)
   * ويضيف كل عنصر إلى قائمة متغيرات الـ Solver.
   */

  const addGroup = (inputs: UserFeedInput[], group: VarEntry["group"]) => {
    for (const f of inputs) {
      // Retrieve nutrient data from the master feed database.

      const fd = feedDatabase[f.name];
      // Every selected feed must exist in the database.
      if (!fd) {
        throw new Error(`Feed "${f.name}" not found in feedDatabase.`);
      }
      // Ratios cannot be negative because they represent proportional amounts.
      if (f.ratio !== undefined && f.ratio < 0) {
        throw new Error(
          `Feed "${f.name}" has a negative ratio (${f.ratio}); ratios must be >= 0.`,
        );
      }

      // Create one LP decision variable representing this feed.
      vars.push({
        varName: `f${idx++}`,
        feedName: f.name,
        group,
        ratio: f.ratio,
        minKg: f.minKg,
        maxKg: f.maxKg,
        fd,
      });
    }
  };

  // Process all feed groups.

  addGroup(roughages ?? [], "roughage");
  addGroup(concentrates ?? [], "concentrate");
  addGroup(minerals ?? [], "mineral");

  return vars;
}
