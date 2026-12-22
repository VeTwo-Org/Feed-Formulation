export type Season = "summer" | "winter";
export interface WeightKg {
    readonly value: number;
    readonly unit: "kg";
}
export interface ManualConditionInput {
    readonly mode: "manual";
    readonly season: Season;
    readonly status: HorseConditionStatus;
    readonly weightKg: number;
}
export interface AutomaticConditionInput {
    readonly mode: "automatic";
    readonly season: Season;
    readonly weightKg: number;
    readonly species: "horse";
    readonly ageInMonths: number;
    readonly productionCategory?: "worker" | "maintained" | "breeder";
    readonly workIntensity?: "light" | "moderate" | "heavy" | "very_heavy";
    readonly maintenanceLevel?: "minimum" | "average" | "high";
    readonly sex?: "male" | "female" | "gelding";
    readonly isBreeding?: boolean;
    readonly pregnantMonth?: number;
    readonly lactatingMonth?: number;
    readonly breedingStatus?: "breeding" | "nonbreeding" | "pregnant" | "lactating";
    readonly pregnancyMonth?: number;
    readonly lactationMonth?: number;
}
export type AnimalConditionInput = ManualConditionInput | AutomaticConditionInput;
export interface GrowingCondition {
    readonly kind: "growing";
    readonly status: GrowingStatus;
    readonly ageInMonths?: number;
}
export interface WorkingCondition {
    readonly kind: "working";
    readonly status: WorkingStatus;
    readonly workIntensity: "light" | "moderate" | "heavy" | "very_heavy";
}
export interface MaintainedCondition {
    readonly kind: "maintained";
    readonly status: MaintainedStatus;
    readonly maintenanceLevel: "minimum" | "average" | "high";
}
export interface StallionCondition {
    readonly kind: "stallion";
    readonly status: StallionStatus;
    readonly sex: "male";
    readonly isBreeding: false;
}
export interface BreedingStallionCondition {
    readonly kind: "stallion";
    readonly status: StallionStatus;
    readonly sex: "male";
    readonly isBreeding: true;
}
export interface PregnantCondition {
    readonly kind: "pregnant";
    readonly status: PregnantStatus;
    readonly sex: "female";
    readonly pregnantMonth: number;
}
export interface LactatingCondition {
    readonly kind: "lactating";
    readonly status: LactatingStatus;
    readonly sex: "female";
    readonly lactatingMonth: number;
}
export type AnimalConditionStatus = GrowingCondition | WorkingCondition | MaintainedCondition | StallionCondition | BreedingStallionCondition | PregnantCondition | LactatingCondition;
export type GrowingStatus = "growing_4m" | "growing_6m" | "growing_12m" | "growing_18m" | "growing_18m_light" | "growing_18m_moderate" | "growing_24m" | "growing_24m_light" | "growing_24m_moderate" | "growing_24m_heavy" | "growing_24m_very_heavy";
export type WorkingStatus = "working_light" | "working_moderate" | "working_heavy" | "working_very_heavy";
export type MaintainedStatus = "adult_minimum" | "adult_average" | "adult_high";
export type StallionStatus = "stallions_nonbreeding" | "stallions_breeding";
export type PregnantStatus = "pregnant_1m" | "pregnant_2m" | "pregnant_3m" | "pregnant_4m" | "pregnant_5m" | "pregnant_6m" | "pregnant_7m" | "pregnant_8m" | "pregnant_9m" | "pregnant_10m" | "pregnant_11m";
export type LactatingStatus = "lactating_1m" | "lactating_2m" | "lactating_3m" | "lactating_4m" | "lactating_5m" | "lactating_6m";
export type HorseConditionStatus = GrowingStatus | WorkingStatus | MaintainedStatus | StallionStatus | PregnantStatus | LactatingStatus;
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
export interface ValidationIssue {
    readonly field: string;
    readonly code: string;
    readonly message: string;
}
export declare class AnimalConditionError extends Error {
    readonly issues: ValidationIssue[];
    constructor(issues: ValidationIssue[]);
}
export type AnimalConditionResult = {
    readonly ok: true;
    readonly output: AnimalConditionOutput;
} | {
    readonly ok: false;
    readonly error: AnimalConditionError;
};
export declare const UNRESOLVED_24MONTH_BOUNDARY: unique symbol;
//# sourceMappingURL=types.d.ts.map