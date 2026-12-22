import type { FeedDatabase, NutrientTotals, VarEntry, AnimalRequirements, DietTableRow } from "../types/Solver.types";
/**
 * ============================================================================
 * sumNutrients()
 * ============================================================================
 *
 * Arabic
 * -------
 * تحسب إجمالى العناصر الغذائية الموجودة فى العليقة النهائية بعد انتهاء
 * الـ Solver.
 *
 * تستقبل الكميات التى اختارها الـ Solver ثم تجمع:
 *
 * - Crude Protein
 * - Digestible Energy
 * - Calcium
 * - Phosphorus
 * - Total Feed Weight
 *
 * هذه الدالة لا تغير أى قيمة داخل الحل.
 * هى مجرد عملية جمع فقط.
 *
 *
 * English
 * --------
 * Calculates the final nutrient totals of the solved ration.
 *
 * The function receives the feed amounts selected by the LP solver and
 * accumulates the contribution of every ingredient.
 *
 * Returned totals include:
 *
 * • Crude Protein (kg)
 * • Digestible Energy (Mcal)
 * • Calcium (g)
 * • Phosphorus (g)
 * • Total Feed Weight (kg)
 *
 * This function is pure.
 * It never modifies the optimization result.
 *
 *
 * Inputs
 * ------
 *
 * feedAmounts
 * Record<FeedName, AmountKg>
 *
 * feedDatabase
 * Complete nutrient database.
 *
 *
 * Returns
 * -------
 *
 * NutrientTotals
 *
 * {
 *   cp_kg,
 *   de_mcal,
 *   ca_g,
 *   p_g,
 *   dm_kg
 * }
 * ============================================================================
 */
export declare function sumNutrients(feedAmounts: Record<string, number>, feedDatabase: FeedDatabase): NutrientTotals;
/**
 * ============================================================================
 * buildRows()
 * ============================================================================
 *
 * Arabic
 * -------
 *
 * تحول نتيجة الـ Solver إلى صفوف جاهزة للعرض داخل CLI أو Dashboard.
 *
 * تقوم ببناء جدول يحتوى على:
 *
 * 1- احتياجات الحيوان (Requirement)
 *
 * 2- كل Feed تم اختياره بواسطة الـ Solver
 *
 * 3- إجمالى العناصر الغذائية التى تم تحقيقها
 *
 *
 * بالنسبة للمعادن:
 *
 * يتم عرض الكمية بالجرام بدلاً من الكيلوجرام لأنها أكثر وضوحاً
 * للمستخدم.
 *
 * أما داخل الـ Solver فكل الحسابات مازالت بالكيلوجرام.
 *
 *
 * English
 * --------
 *
 * Converts the optimization result into display-ready table rows.
 *
 * The output table consists of:
 *
 * 1. Animal nutrient requirements.
 *
 * 2. Every feed selected by the LP solver.
 *
 * 3. Final achieved nutrient totals.
 *
 * Mineral ingredients are displayed in grams instead of kilograms for
 * better readability.
 *
 * This function only formats data.
 * It never changes the optimization solution.
 *
 *
 * Inputs
 * ------
 *
 * vars
 * Solver variables.
 *
 * feedAmounts
 * Final feed quantities selected by HiGHS.
 *
 * animal
 * Animal nutrient requirements.
 *
 * totals
 * Calculated nutrient totals.
 *
 *
 * Returns
 * -------
 *
 * DietTableRow[]
 *
 * A formatted table ready for CLI or API output.
 * ============================================================================
 */
export declare function buildRows(vars: VarEntry[], feedAmounts: Record<string, number>, animal: AnimalRequirements, totals: NutrientTotals): DietTableRow[];
//# sourceMappingURL=sum.d.ts.map