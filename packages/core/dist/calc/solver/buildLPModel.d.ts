/**
 * ============================================================================
 * LP MODEL BUILDER
 * ============================================================================
 *
 * Arabic
 * -------
 * هذا الملف مسؤول عن تحويل جميع بيانات الحيوان والأعلاف والقيود الغذائية
 * إلى نموذج Linear Programming بصيغة CPLEX LP.
 *
 * هذا الملف لا يقوم بحساب العليقة.
 *
 * بل يقوم فقط ببناء المشكلة الرياضية التى سيتم إرسالها إلى HiGHS Solver.
 *
 * Workflow:
 *
 * Animal + Feed Database
 *          ↓
 * Build Constraints
 *          ↓
 * Build Objective Function
 *          ↓
 * Build Bounds
 *          ↓
 * Export LP Text
 *
 *
 * English
 * --------
 * This file translates the nutrition problem into a mathematical
 * Linear Programming (LP) model in CPLEX LP format.
 *
 * It DOES NOT formulate diets.
 *
 * It only builds the optimization problem that will later be solved
 * by HiGHS.
 *
 * ============================================================================
 */
import type { VarEntry, AnimalRequirements, RoughageConcentrateRatio, AnimalMineralLimits } from "../types/Solver.types";
interface LPModelParams {
    vars: VarEntry[];
    animal: AnimalRequirements;
    totalIntakeKg: number | {
        min: number;
        max: number;
    };
    limits: AnimalMineralLimits;
    cpTolerancePct: number;
    roughageConcentrateRatio?: RoughageConcentrateRatio;
    forageFractionOverride?: number;
    objectiveExpr: string;
}
/**
 * ============================================================================
 * Arabic
 * -------
 * يقوم بتحويل مجموعة معاملات ومتغيرات إلى معادلة Linear Programming.
 *
 * مثال:
 *
 * [
 *   {coef:0.18,varName:"f0"},
 *   {coef:-2,varName:"f1"}
 * ]
 *
 * تصبح
 *
 * 0.18 f0 - 2 f1
 *
 * كما يقوم بحذف المعاملات التى تساوى صفراً حتى لا يتم إنشاء
 * قيود غير ضرورية.
 *
 *
 * Inputs
 *
 * terms[]
 *
 * Outputs
 *
 * LP Linear Expression
 *
 *
 * English
 * --------
 * Converts an array of linear coefficients into a valid LP expression.
 *
 * Zero coefficients are automatically removed.
 *
 * ============================================================================
 */
/**
 * Renders a list of {coef, varName} terms as a valid LP-format linear
 * expression, e.g. [{coef:0.18,varName:"f0"},{coef:-3.4,varName:"f1"}]
 * -> "0.18 f0 - 3.4 f1". Terms with ~0 coefficient are dropped so unused
 * feeds don't clutter (or break) a constraint row.
 */
export declare function buildLinearExpr(terms: {
    coef: number;
    varName: string;
}[]): string;
/**
 * ============================================================================
 * Arabic
 * -------
 * يبنى قيود النسب بين الأعلاف داخل نفس المجموعة.
 *
 * مثال:
 *
 * Hay = 2
 * Straw = 1
 *
 * ينتج:
 *
 * Hay = 2 × Straw
 *
 * أى:
 *
 * 1 Hay - 2 Straw = 0
 *
 * إذا لم يحدد المستخدم Ratio
 * فلن يتم إنشاء أى Constraint.
 *
 *
 * Inputs
 *
 * vars[]
 *
 * Outputs
 *
 * LP Constraints
 *
 *
 * English
 * --------
 * Creates hard equality constraints between feeds that have
 * user-defined ratios.
 *
 * ============================================================================
 */
/**
 * Translates each group's user-supplied `ratio` values into hard linear
 * equality constraints, e.g. "Feed A must be 2x Feed B" (ratios 2 and 1)
 * becomes `1 fA - 2 fB = 0`. All ratio-bearing feeds within a group are
 * chained to the first one (the "anchor"), which transitively pins every
 * pairwise ratio in the group. Feeds with no `ratio` are left as free
 * variables, unconstrained relative to their group-mates.
 */
export declare function buildRatioConstraints(vars: VarEntry[]): string[];
/**
 * ============================================================================
 * Arabic
 * -------
 * يقوم ببناء قيود نسبة Roughage إلى Concentrate.
 *
 * مثال:
 *
 * 60 : 40
 *
 * مع Tolerance ±2%
 *
 * سيتم إنشاء قيدين:
 *
 * Roughage >= LowerBound
 *
 * Roughage <= UpperBound
 *
 * وليس قيداً واحداً.
 *
 * لأن استخدام حدين يجعل النموذج أكثر استقراراً.
 *
 *
 * Inputs
 *
 * vars
 *
 * ratio
 *
 * tolerance
 *
 *
 * Outputs
 *
 * Constraint Lines
 *
 *
 * English
 * --------
 * Builds lower and upper constraints for the forage-to-concentrate ratio.
 *
 * Two constraints are generated instead of one exact equality
 * to improve solver stability.
 *
 * ============================================================================
 */
export declare function buildRoughageConcentrateConstraints(vars: VarEntry[], ratio?: RoughageConcentrateRatio, tolerancePct?: number): string[];
/**
 * ============================================================================
 * LP MODEL GENERATOR
 * ============================================================================
 *
 * Arabic
 * -------
 * هذه هى الدالة الأساسية داخل الملف.
 *
 * وظيفتها إنشاء نموذج Linear Programming كامل
 * بصيغة CPLEX LP.
 *
 * لا تقوم بحساب العليقة.
 *
 * وإنما تقوم فقط بتحويل بيانات التغذية إلى معادلات رياضية.
 *
 * ------------------------------------------------------------
 *
 * Steps
 *
 * 1)
 * تجهيز معاملات البروتين والطاقة والكالسيوم والفوسفور.
 *
 * 2)
 * إنشاء قيود الوزن الكلى.
 *
 * 3)
 * إنشاء قيود نسبة Roughage / Concentrate.
 *
 * 4)
 * إنشاء قيود البروتين.
 *
 * 5)
 * إنشاء قيود الطاقة.
 *
 * 6)
 * إنشاء قيود الكالسيوم.
 *
 * 7)
 * إنشاء قيود الفوسفور.
 *
 * 8)
 * إنشاء قيود النسب بين الأعلاف.
 *
 * 9)
 * إنشاء Bounds لكل Feed Variable.
 *
 * 10)
 * إنشاء Objective Function.
 *
 * 11)
 * تصدير الملف بصيغة CPLEX LP.
 *
 *
 * Inputs
 *
 * vars
 * جميع المتغيرات المستخدمة داخل النموذج.
 *
 * animal
 * احتياجات الحيوان.
 *
 * totalIntakeKg
 * الحد الأدنى أو الأعلى لكمية الغذاء.
 *
 * limits
 * الحدود العامة للكالسيوم والفوسفور.
 *
 * cpTolerancePct
 * نسبة السماح لانحراف البروتين.
 *
 * forageFractionOverride
 * إجبار نسبة Roughage إذا أراد المستخدم.
 *
 * roughageConcentrateRatio
 * نسبة Roughage إلى Concentrate.
 *
 * objectiveExpr
 * الدالة الهدف التى سيتم تصغيرها.
 *
 *
 * Output
 *
 * Complete LP Model
 *
 * جاهز للإرسال مباشرة إلى HiGHS Solver.
 *
 * ============================================================================
 *
 *
 * English
 * --------
 *
 * Main LP model generator.
 *
 * This function converts nutrition requirements into
 * a complete mathematical optimization model
 * in CPLEX LP format.
 *
 * Responsibilities:
 *
 * • Build nutrient coefficients
 * • Build weight constraints
 * • Build forage constraints
 * • Build protein constraints
 * • Build energy constraints
 * • Build calcium constraints
 * • Build phosphorus constraints
 * • Build ingredient ratio constraints
 * • Build variable bounds
 * • Build objective function
 * • Export final LP text
 *
 * Return
 *
 * Complete LP model ready for HiGHS.
 *
 * ============================================================================
 */
/** Assembles the full CPLEX-LP-format problem text HiGHS will parse and solve. */
export declare function buildLPModel(params: LPModelParams): string;
export {};
//# sourceMappingURL=buildLPModel.d.ts.map