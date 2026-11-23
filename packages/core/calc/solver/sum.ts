// ============================================================================
// Nutrient Summary & Output Formatting
// ----------------------------------------------------------------------------
// This module is responsible ONLY for post-processing.
//
// It does NOT participate in optimization.
//
// Workflow:
//
// LP Solver
//      ↓
// Optimal Feed Amounts
//      ↓
// sumNutrients()
//      ↓
// buildRows()
//      ↓
// CLI Table / API Response
//
// Responsibilities:
//
// 1. Calculate achieved nutrient totals.
// 2. Format feeds into human-readable rows.
// 3. Convert mineral feeds from kg → grams for display.
// 4. Produce the final nutrition table shown to the user.
//
// This module never changes the LP model or optimization result.
// ============================================================================
// -----------------------------------------------------------------------------
// 4. INTERNAL — nutrient totals + CLI-table row formatting
// -----------------------------------------------------------------------------
import { isMineral } from "../mineralLimitation";
import type {
  FeedDatabase,
  NutrientTotals,
  VarEntry,
  AnimalRequirements,
  DietTableRow,
} from "../types/Solver.types";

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
export function sumNutrients(
  feedAmounts: Record<string, number>,
  feedDatabase: FeedDatabase,
): NutrientTotals {
  return Object.entries(feedAmounts).reduce<NutrientTotals>(
    // Add this feed's nutrient contribution to the running totals.
    (totals, [name, kg]) => {
      const fd = feedDatabase[name];
      if (!fd || kg <= 0) return totals;
      return {
        cp_kg: totals.cp_kg + kg * (fd.cp / 100),
        de_mcal: totals.de_mcal + kg * fd.de,
        ca_g: totals.ca_g + kg * (fd.ca / 100) * 1000,
        p_g: totals.p_g + kg * (fd.p / 100) * 1000,
        dm_kg: totals.dm_kg + kg,
      };
    },
    { cp_kg: 0, de_mcal: 0, ca_g: 0, p_g: 0, dm_kg: 0 },
  );
}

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

export function buildRows(
  vars: VarEntry[],
  feedAmounts: Record<string, number>,
  animal: AnimalRequirements,
  totals: NutrientTotals,
): DietTableRow[] {
  // Final table that will be returned to the CLI/UI.
  const rows: DietTableRow[] = [];

  const intakeDisplay =
    typeof animal.totalIntakeKg === "number"
      ? `${animal.totalIntakeKg.toFixed(2)} Kg`
      : `${animal.totalIntakeKg.min.toFixed(2)} - ${animal.totalIntakeKg.max.toFixed(2)} Kg`;

  // First row: animal nutritional requirements.

  rows.push({
    feedStuff: "Nutrient Requirement (NR)",
    amount: intakeDisplay,
    cp: `${animal.reqCP_kg.toFixed(3)} Kg`,
    de: `${animal.reqDE_mcal.toFixed(2)} Mcal`,
    ca: `${animal.reqCa_g.toFixed(2)} g`,
    p: `${animal.reqP_g.toFixed(2)} g`,
  });

  // Build one display row for every feed actually used in the solution.

  for (const v of vars) {
    const amtKg = feedAmounts[v.feedName] ?? 0;
    if (amtKg <= 1e-6) continue; // only feeds the solver actually chose
    const fd = v.fd;

    // Minerals are displayed in grams instead of kilograms.

    if (isMineral(fd)) {
      const amtG = amtKg * 1000;
      rows.push({
        feedStuff: v.feedName,
        amount: `${amtG.toFixed(2)} g`,
        cp: "---",
        de: "---",
        ca:
          fd.ca > 0 ? `${(amtKg * (fd.ca / 100) * 1000).toFixed(2)} g` : "---",
        p: fd.p > 0 ? `${(amtKg * (fd.p / 100) * 1000).toFixed(2)} g` : "---",
      });
    } else {
      rows.push({
        feedStuff: v.feedName,
        amount: `${amtKg.toFixed(2)} kg`,
        cp: `${(amtKg * (fd.cp / 100)).toFixed(3)}`,
        de: `${(amtKg * fd.de).toFixed(2)}`,
        ca: `${(amtKg * (fd.ca / 100) * 1000).toFixed(2)} g`,
        p: `${(amtKg * (fd.p / 100) * 1000).toFixed(2)} g`,
      });
    }
  }

  // Final summary row showing achieved nutrient totals.

  rows.push({
    feedStuff: "Total Achieved",
    amount: `${totals.dm_kg.toFixed(2)} kg`,
    cp: `${totals.cp_kg.toFixed(2)} Kg`,
    de: `${totals.de_mcal.toFixed(2)} Mcal`,
    ca: `${totals.ca_g.toFixed(2)} g`,
    p: `${totals.p_g.toFixed(2)} g`,
  });

  return rows;
}
