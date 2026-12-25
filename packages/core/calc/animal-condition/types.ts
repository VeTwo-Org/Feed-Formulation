//==========================================================================================//
//  Animal Condition & Status — Type Definitions                                            //
//  Discriminated unions prevent contradictory states at the type level.                    //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Season — independent of physiological/production status
// -----------------------------------------------------------------------------

export type Season = "summer" | "winter";

// -----------------------------------------------------------------------------
// Weight — always numeric, always kg
// -----------------------------------------------------------------------------

export interface WeightKg {
  readonly value: number;
  readonly unit: "kg";
}

// -----------------------------------------------------------------------------
// Input modes — discriminated union. Manual and automatic cannot be mixed.
// -----------------------------------------------------------------------------

// Mode A — Complete Manual Input
export interface ManualConditionInput {
  readonly mode: "manual";
  readonly season: Season;
  readonly status: HorseConditionStatus;
  readonly weightKg: number;
}

// Mode B — Automatic Status Resolution
export interface AutomaticConditionInput {
  readonly mode: "automatic";
  readonly season: Season;
  readonly weightKg: number;
  readonly species: "horse";
  readonly ageInMonths: number;
  // Required for adults (age > 24 months)
  readonly productionCategory?: "worker" | "maintained" | "breeder";
  // Required when productionCategory === "worker"
  readonly workIntensity?: "light" | "moderate" | "heavy" | "very_heavy";
  // Required when productionCategory === "maintained"
  readonly maintenanceLevel?: "minimum" | "average" | "high";
  // Required when productionCategory === "breeder" (horse-specific)
  readonly sex?: "male" | "female" | "gelding";
  readonly isBreeding?: boolean;
  readonly pregnantMonth?: number; // 1-11, female only
  readonly lactatingMonth?: number; // 1-6, female only
  // Spec extension: unified breeding status enum
  readonly breedingStatus?:
    | "breeding"
    | "nonbreeding"
    | "pregnant"
    | "lactating";
  readonly pregnancyMonth?: number; // 1-11, female only (alias for pregnantMonth)
  readonly lactationMonth?: number; // 1-6, female only (alias for lactatingMonth)
}

export type AnimalConditionInput =
  | ManualConditionInput
  | AutomaticConditionInput;

// -----------------------------------------------------------------------------
// Output status — discriminated union. Each variant carries only the fields
// that are valid for that status, making contradictory states unrepresentable.
// -----------------------------------------------------------------------------

// Growing (age < 24 months, automatic mode only; optional in manual mode)
export interface GrowingCondition {
  readonly kind: "growing";
  readonly status: GrowingStatus;
  readonly ageInMonths?: number;
}

// Working (adult, productionCategory === "worker")
export interface WorkingCondition {
  readonly kind: "working";
  readonly status: WorkingStatus;
  readonly workIntensity: "light" | "moderate" | "heavy" | "very_heavy";
}

// Maintained (adult, productionCategory === "maintained")
export interface MaintainedCondition {
  readonly kind: "maintained";
  readonly status: MaintainedStatus;
  readonly maintenanceLevel: "minimum" | "average" | "high";
}

// Stallion (adult male breeder, not breeding)
export interface StallionCondition {
  readonly kind: "stallion";
  readonly status: StallionStatus;
  readonly sex: "male";
  readonly isBreeding: false;
}

// Breeding stallion (adult male breeder, breeding)
export interface BreedingStallionCondition {
  readonly kind: "stallion";
  readonly status: StallionStatus;
  readonly sex: "male";
  readonly isBreeding: true;
}

// Pregnant (adult female breeder)
export interface PregnantCondition {
  readonly kind: "pregnant";
  readonly status: PregnantStatus;
  readonly sex: "female";
  readonly pregnantMonth: number; // 1-11
}

// Lactating (adult female breeder)
export interface LactatingCondition {
  readonly kind: "lactating";
  readonly status: LactatingStatus;
  readonly sex: "female";
  readonly lactatingMonth: number; // 1-6
}

// Adult non-breeding, non-pregnant, non-lactating, non-working (maintained fallback)
// This is reached when productionCategory === "maintained" and no work/maintenance
// info is needed beyond the level itself. Handled by MaintainedCondition above.

export type AnimalConditionStatus =
  | GrowingCondition
  | WorkingCondition
  | MaintainedCondition
  | StallionCondition
  | BreedingStallionCondition
  | PregnantCondition
  | LactatingCondition;

// -----------------------------------------------------------------------------
// Status string unions (for manual mode validation and data lookups)
// -----------------------------------------------------------------------------

export type GrowingStatus =
  | "growing_4m"
  | "growing_6m"
  | "growing_12m"
  | "growing_18m"
  | "growing_18m_light"
  | "growing_18m_moderate"
  | "growing_24m"
  | "growing_24m_light"
  | "growing_24m_moderate"
  | "growing_24m_heavy"
  | "growing_24m_very_heavy";

export type WorkingStatus =
  | "working_light"
  | "working_moderate"
  | "working_heavy"
  | "working_very_heavy";

export type MaintainedStatus = "adult_minimum" | "adult_average" | "adult_high";

export type StallionStatus = "stallions_nonbreeding" | "stallions_breeding";

export type PregnantStatus =
  | "pregnant_1m"
  | "pregnant_2m"
  | "pregnant_3m"
  | "pregnant_4m"
  | "pregnant_5m"
  | "pregnant_6m"
  | "pregnant_7m"
  | "pregnant_8m"
  | "pregnant_9m"
  | "pregnant_10m"
  | "pregnant_11m";

export type LactatingStatus =
  | "lactating_1m"
  | "lactating_2m"
  | "lactating_3m"
  | "lactating_4m"
  | "lactating_5m"
  | "lactating_6m";

export type HorseConditionStatus =
  | GrowingStatus
  | WorkingStatus
  | MaintainedStatus
  | StallionStatus
  | PregnantStatus
  | LactatingStatus;

// -----------------------------------------------------------------------------
// Normalized output contract
// -----------------------------------------------------------------------------

export interface AnimalConditionOutput {
  readonly species: "horse";
  readonly inputMode: "manual" | "automatic";
  readonly season: Season;
  readonly weightKg: number;
  readonly ageInMonths?: number;
  readonly sex?: "male" | "female" | "gelding";
  readonly productionCategory?: "worker" | "maintained" | "breeder";
  readonly condition: AnimalConditionStatus;
}

// -----------------------------------------------------------------------------
// Validation errors
// -----------------------------------------------------------------------------

export interface ValidationIssue {
  readonly field: string;
  readonly code: string;
  readonly message: string;
}

export class AnimalConditionError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super("Animal condition validation failed.");
    this.name = "AnimalConditionError";
    this.issues = issues;
  }
}

// -----------------------------------------------------------------------------
// Resolution result
// -----------------------------------------------------------------------------

export type AnimalConditionResult =
  | {
      readonly ok: true;
      readonly output: AnimalConditionOutput;
    }
  | {
      readonly ok: false;
      readonly error: AnimalConditionError;
    };

// -----------------------------------------------------------------------------
// Domain decision tracking
// -----------------------------------------------------------------------------

export const UNRESOLVED_24MONTH_BOUNDARY = Symbol(
  "unresolved.24month.boundary",
);
