import type { FeedDatabase, UserFeedInput, VarEntry } from "../types/Solver.types";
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
export declare function collectVars(feedDatabase: FeedDatabase, roughages: UserFeedInput[], concentrates: UserFeedInput[], minerals: UserFeedInput[]): VarEntry[];
//# sourceMappingURL=vars.d.ts.map