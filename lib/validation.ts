// lib/validation.ts
// Client-side validation adapter helpers for the Horse formulation form.
// Core calls are made via server actions (app/actions/validation.ts).
// This file contains only client-safe types and pure helper functions.

export const HORSE_SPECIES = "horse" as const;

// -----------------------------------------------------------------------------
// Types (mirrored from core for client-side use)
// -----------------------------------------------------------------------------

export interface FieldError {
  field: string;
  message: string;
  code: string;
}

export interface AnimalStatusOption {
  value: string;
  label: string;
}

export interface ValidationIssue {
  code: string;
  path: readonly (string | number)[];
  message: string;
  severity: "error" | "warning";
}

export interface PipelineInput {
  species: string;
  statusId: string;
  parameters: Record<string, unknown>;
  feedIds: readonly string[];
}

export interface PipelineResult {
  valid: boolean;
  value?: {
    species: string;
    statusId: string;
    parameters: Record<string, unknown>;
    eligibleFeeds: readonly string[];
    disabledFeeds: readonly string[];
    feedResults: readonly CandidateFeedResult[];
  };
  issues: readonly ValidationIssue[];
}

export interface CandidateFeedResult {
  feedId: string;
  result: {
    valid: boolean;
    issues: readonly ValidationIssue[];
  };
}

export interface CandidateListResult {
  enabled: readonly string[];
  disabled: readonly string[];
  results: readonly CandidateFeedResult[];
}

export interface StatusInputRequirements {
  required: readonly string[];
  optional: readonly string[];
  conditional: Record<string, { when: string; required: readonly string[] }>;
  bounds: Record<string, { min?: number; max?: number; enum?: readonly string[] }>;
}

export interface StatusInputRequirementsResult {
  exists: boolean;
  requirements?: StatusInputRequirements;
}

// -----------------------------------------------------------------------------
// Field labels and enum options
// -----------------------------------------------------------------------------

export const FIELD_LABELS: Record<string, string> = {
  ageInMonths: "Age (months)",
  productionCategory: "Production category",
  workIntensity: "Work intensity",
  maintenanceLevel: "Maintenance level",
  sex: "Sex",
  isBreeding: "Breeding",
  pregnantMonth: "Pregnant month",
  pregnancyMonth: "Pregnancy month",
  lactatingMonth: "Lactating month",
  lactationMonth: "Lactation month",
  breedingStatus: "Breeding status",
  working: "Working",
};

export const ENUM_OPTIONS: Record<string, { value: string; label: string }[]> = {
  productionCategory: [
    { value: "worker", label: "Worker" },
    { value: "maintained", label: "Maintained" },
    { value: "breeder", label: "Breeder" },
  ],
  workIntensity: [
    { value: "light", label: "Light" },
    { value: "moderate", label: "Moderate" },
    { value: "heavy", label: "Heavy" },
    { value: "very_heavy", label: "Very heavy" },
  ],
  maintenanceLevel: [
    { value: "minimum", label: "Minimum" },
    { value: "average", label: "Average" },
    { value: "high", label: "High" },
  ],
  sex: [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "gelding", label: "Gelding" },
  ],
  breedingStatus: [
    { value: "breeding", label: "Breeding" },
    { value: "nonbreeding", label: "Non-breeding" },
    { value: "pregnant", label: "Pregnant" },
    { value: "lactating", label: "Lactating" },
  ],
};

// -----------------------------------------------------------------------------
// Pure helper functions
// -----------------------------------------------------------------------------

export function mapIssuesToFieldErrors(
  issues: readonly ValidationIssue[],
): FieldError[] {
  return issues.map((issue) => ({
    field: issue.path.join(".") || "form",
    message: issue.message,
    code: issue.code,
  }));
}

export function getFieldError(
  errors: readonly FieldError[],
  fieldName: string,
): FieldError | undefined {
  return errors.find((e) => e.field === fieldName);
}

export function hasFieldError(
  errors: readonly FieldError[],
  fieldName: string,
): boolean {
  return errors.some((e) => e.field === fieldName);
}

export function getFeedIneligibilityReason(
  result: CandidateFeedResult,
): string | null {
  if (result.result.valid) return null;
  const issues = result.result.issues;
  if (issues.length === 0) return "Not eligible";
  return issues.map((i) => i.message).join("; ");
}

export function isFeedEligible(result: CandidateFeedResult): boolean {
  return result.result.valid === true;
}

export function getRequiredFieldsForStatus(
  reqs: StatusInputRequirements | null,
): readonly string[] {
  if (!reqs) return [];
  return reqs.required;
}

export function getOptionalFieldsForStatus(
  reqs: StatusInputRequirements | null,
): readonly string[] {
  if (!reqs) return [];
  return reqs.optional;
}

export function getNumericBoundsForStatus(
  reqs: StatusInputRequirements | null,
): Record<string, { min?: number; max?: number; enum?: readonly string[] }> {
  if (!reqs) return {};
  return reqs.bounds;
}

// -----------------------------------------------------------------------------
// Stale-result prevention helper
// -----------------------------------------------------------------------------

export class RequestCounter {
  private counter = 0;

  next(): number {
    return ++this.counter;
  }

  isCurrent(id: number): boolean {
    return id === this.counter;
  }

  reset(): void {
    this.counter = 0;
  }
}