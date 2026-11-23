export interface FeedData {
  type:
    | "roughage"
    | "protein"
    | "energy"
    | "mineral"
    | "mineral_calcium"
    | "mineral_phosphorus"
    | ("mineral" | "mineral_calcium" | "mineral_phosphorus")[];
  cp: number; // % of DM
  de: number; // Mcal/kg DM
  ca: number; // % of DM
  p: number; // % of DM

  constraints?: FeedConstraints;
}

/** Keyed by feed name, e.g. { "Alfalfa Hay": {...}, "DCP": {...} } */
export type FeedDatabase = Record<string, FeedData>;

export type Intake =
  | number
  | {
      min: number;
      max: number;
    };

export interface AnimalRequirements {
  totalIntakeKg: Intake;

  reqCP_kg: number;
  reqDE_mcal: number;
  reqCa_g: number;
  reqP_g: number;
}

export interface UserFeedInput {
  name: string;
  ratio?: number;

  minKg?: number;
  maxKg?: number;
}

export interface NutrientTotals {
  cp_kg: number;
  de_mcal: number;
  ca_g: number;
  p_g: number;
  dm_kg: number;
}

export interface DietTableRow {
  feedStuff: string;
  amount: string;
  cp?: string;
  de?: string;
  ca?: string;
  p?: string;
}

export interface DietFormulationInput {
  species: string;
  feedDatabase: FeedDatabase;
  roughages: UserFeedInput[];
  concentrates: UserFeedInput[];
  /**
   * Mineral feeds to consider (e.g. DCP, Limestone, any custom mineral mix).
   * If omitted, every FeedDatabase entry with type === "mineral" is
   * auto-included as a free (unratioed) variable — no hardcoded DCP/Limestone
   * names required.
   */
  minerals?: UserFeedInput[];
  animal: AnimalRequirements;
  roughageConcentrateRatio?: RoughageConcentrateRatio;
  /**
   * Optional hard lock on the forage share of total DMI (0-1), e.g. 0.6 for
   * "60% forage by weight". If omitted, HiGHS is free to pick whatever
   * forage:concentrate split satisfies the CP band, DE/Ca/P floors, and any
   * per-feed ratio locks.
   */
  forageFractionOverride?: number;
  /**
   * Width of the CP band around reqCP_kg, in percent (default 2 → ±2%).
   * Achieved CP is constrained to sit inside [reqCP_kg*(1-tol), reqCP_kg*(1+tol)].
   */
  cpTolerancePct?: number;
}

export interface DietFormulationResult {
  /**
   * Ready-to-render table rows: NR row, one row per feed actually used
   * (amount > 0), then a "Total Achieved" row. This is the primary output —
   * everything else on this object is optional diagnostic detail.
   */
  rows: DietTableRow[];
  feedAmounts: Record<string, number>; // kg DM, per individual feed name
  minerals: Record<string, number>; // grams, per individual mineral feed name (only those used)
  totals: NutrientTotals;
  status: string; // raw HiGHS status string, e.g. "Optimal"
  objectiveValue?: number;
  meta: {
    forageFraction: number;
    concentrateFraction: number;
    mineralFraction: number;
    warnings: FeedWarning[];
  };
}

// -----------------------------------------------------------------------------
// 2. INTERNAL — one LP column per feed
// -----------------------------------------------------------------------------

export interface VarEntry {
  varName: string; // sanitized LP identifier, e.g. "f0" — feed names may contain spaces/punctuation LP format can't parse
  feedName: string; // original key in feedDatabase, used to map the solution back
  group: "roughage" | "concentrate" | "mineral";
  ratio?: number;

  minKg?: number;
  maxKg?: number;

  fd: FeedData;
}

export interface AnimalMineralLimits {
  calcium: MineralLimit;

  phosphorus: MineralLimit;
}

export interface FeedConstraints {
  maxFraction?: number;

  warningFraction?: number;

  maxKg?: number;

  warningKg?: number;

  solver?: "none" | "warning" | "hard";

  warningMessage?: string;

  recommendation?: string;
}

export type MineralLimitsDatabase = Record<string, AnimalMineralLimits>;

export interface FeedWarning {
  feed: string;

  message: string;

  recommendation?: string;
}

/**
 * Safe intake limits for one mineral.
 *
 * All values are expressed as grams per animal per day.
 */
export interface MineralLimit {
  /**
   * Measurement unit.
   *
   * Example:
   * "g/day"
   */
  unit: "g/day";

  /**
   * Lowest biologically acceptable intake.
   */
  min: number;

  /**
   * Highest safe intake.
   */
  max: number;

  /**
   * Percentage tolerance applied around the requirement
   * before clamping to min/max.
   */
  tolerancePercent: number;
}
/**
 * Dynamically walks roughages, concentrates, and minerals (in that order) and
 * assigns each one an LP variable. No feed names, counts, or group sizes are
 * assumed — this loop is the entire "column generation" step of the model.
 */

export interface RoughageConcentrateRatio {
  roughage: number;
  concentrate: number;
}
