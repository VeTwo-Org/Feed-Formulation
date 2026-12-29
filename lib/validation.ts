// lib/validation.ts
// Client-side validation adapter helpers for the Horse formulation form.
// Core calls are made via server actions (app/actions/validation.ts).
// This file contains only client-safe types and pure helper functions.

export const HORSE_SPECIES = 'horse' as const;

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
  severity: 'error' | 'warning';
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
//
// Presentational-only UI mappings tied to the canonical horse parameter contract
// in @vetwo/feed-core/animal-status (HorseParameterSchema / HORSE_* constants).
//
// - `FIELD_LABELS`: human-readable labels for form fields. Keys are canonical
//   parameter names; labels never flow into calculations or lookups.
// - `ENUM_OPTIONS`: human-readable labels for enumerated parameters. Option
//   `value`s are canonical enum values from HorseParameterSchema; labels are
//   presentation-only.
//
// Do not maintain a second canonical list here — status IDs and parameter
// names come from the domain contract above.

export const FIELD_LABELS: Record<string, string> = {
  ageInMonths: 'Age (months)',
  productionCategory: 'Production category',
  workIntensity: 'Work intensity',
  maintenanceLevel: 'Maintenance level',
  sex: 'Sex',
  isBreeding: 'Breeding',
  pregnantMonth: 'Pregnant month',
  pregnancyMonth: 'Pregnancy month',
  lactatingMonth: 'Lactating month',
  lactationMonth: 'Lactation month',
  breedingStatus: 'Breeding status',
  working: 'Working',
};

export const ENUM_OPTIONS: Record<string, { value: string; label: string }[]> = {
  productionCategory: [
    { value: 'worker', label: 'Worker' },
    { value: 'maintained', label: 'Maintained' },
    { value: 'breeder', label: 'Breeder' },
  ],
  workIntensity: [
    { value: 'light', label: 'Light' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'heavy', label: 'Heavy' },
    { value: 'very_heavy', label: 'Very heavy' },
  ],
  maintenanceLevel: [
    { value: 'minimum', label: 'Minimum' },
    { value: 'average', label: 'Average' },
    { value: 'high', label: 'High' },
  ],
  sex: [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'gelding', label: 'Gelding' },
  ],
  breedingStatus: [
    { value: 'breeding', label: 'Breeding' },
    { value: 'nonbreeding', label: 'Non-breeding' },
    { value: 'pregnant', label: 'Pregnant' },
    { value: 'lactating', label: 'Lactating' },
  ],
  isBreeding: [
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' },
  ],
  working: [
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' },
  ],
};

// -----------------------------------------------------------------------------
// Pure helper functions
// -----------------------------------------------------------------------------

export function mapIssuesToFieldErrors(issues: readonly ValidationIssue[]): FieldError[] {
  return issues.map((issue) => ({
    field: issue.path.join('.') || 'form',
    message: issue.message,
    code: issue.code,
  }));
}

export function getFieldError(
  errors: readonly FieldError[],
  fieldName: string
): FieldError | undefined {
  return errors.find((e) => e.field === fieldName);
}

export function hasFieldError(errors: readonly FieldError[], fieldName: string): boolean {
  return errors.some((e) => e.field === fieldName);
}

export function getFeedIneligibilityReason(result: CandidateFeedResult): string | null {
  if (result.result.valid) return null;
  const issues = result.result.issues;
  if (issues.length === 0) return 'Not eligible';
  return issues.map((i) => i.message).join('; ');
}

export function isFeedEligible(result: CandidateFeedResult): boolean {
  return result.result.valid === true;
}

export function getRequiredFieldsForStatus(
  reqs: StatusInputRequirements | null
): readonly string[] {
  if (!reqs) return [];
  return reqs.required;
}

export function getOptionalFieldsForStatus(
  reqs: StatusInputRequirements | null
): readonly string[] {
  if (!reqs) return [];
  return reqs.optional;
}

export function getNumericBoundsForStatus(
  reqs: StatusInputRequirements | null
): Record<string, { min?: number; max?: number; enum?: readonly string[] }> {
  if (!reqs) return {};
  return reqs.bounds;
}

/**
 * Integer-typed horse parameters (from HorseParameterSchema).
 */
export const INTEGER_FIELDS = new Set([
  'pregnantMonth',
  'pregnancyMonth',
  'lactatingMonth',
  'lactationMonth',
]);

/**
 * Builds the engine-bound parameter payload from raw form string values.
 * Empty strings are omitted (never coerced to zero). Booleans are parsed from
 * "true"/"false". Numeric strings become numbers; other strings pass through.
 */
export function buildEngineParameters(raw: Record<string, string>): Record<string, unknown> {
  const parameters: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value === '') continue;
    if (value === 'true' || value === 'false') {
      parameters[key] = value === 'true';
      continue;
    }
    const num = Number(value);
    if (Number.isFinite(num) && value.trim() !== '') {
      parameters[key] = num;
    } else {
      parameters[key] = value;
    }
  }
  return parameters;
}

export interface ValidateInputsInput {
  statusId: string;
  weightKg: string;
  season: string;
  rawParameters: Record<string, string>;
  requiredFields: readonly string[];
  optionalFields: readonly string[];
  bounds: Record<string, { min?: number; max?: number; enum?: readonly string[] }>;
  draftFeeds: { feedId: string }[];
}

/**
 * Pure, server-safe field-level validation for the horse-input form.
 * Reads raw string parameters (never coerces "" to zero) and returns
 * field-level errors. No nutrient calculations, solver calls, or legacy code.
 */
export function validateInputs(input: ValidateInputsInput): FieldError[] {
  const {
    statusId,
    weightKg,
    season,
    rawParameters: params,
    requiredFields,
    optionalFields,
    bounds,
    draftFeeds,
  } = input;
  const errors: FieldError[] = [];

  if (!statusId) {
    errors.push({
      field: 'statusId',
      message: 'Select a Horse status.',
      code: 'REQUIRED_FIELD',
    });
  }

  const weight = Number(weightKg);
  if (weightKg.trim() === '' || !Number.isFinite(weight) || weight <= 0) {
    errors.push({
      field: 'weightKg',
      message: 'Enter a body weight greater than zero.',
      code: 'INVALID_WEIGHT',
    });
  }

  if (season !== 'summer' && season !== 'winter') {
    errors.push({
      field: 'season',
      message: 'Select a season.',
      code: 'INVALID_SEASON',
    });
  }

  const fieldsToValidate = new Set([...requiredFields, ...optionalFields]);
  for (const field of fieldsToValidate) {
    const raw = params[field] ?? '';
    const isRequired = requiredFields.includes(field);
    const label = FIELD_LABELS[field] ?? field;

    if (raw === '') {
      if (isRequired) {
        errors.push({
          field,
          message: `${label} is required for this status.`,
          code: 'REQUIRED_FIELD',
        });
      }
      continue;
    }

    const options = ENUM_OPTIONS[field];
    if (options) {
      if (!options.some((option) => option.value === raw)) {
        errors.push({
          field,
          message: `Select a valid ${label.toLowerCase()}.`,
          code: 'INVALID_FIELD_VALUE',
        });
      }
      continue;
    }

    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) {
      errors.push({
        field,
        message: `${label} must be a finite number.`,
        code: 'INVALID_FIELD_VALUE',
      });
      continue;
    }
    if (INTEGER_FIELDS.has(field) && !Number.isInteger(numeric)) {
      errors.push({
        field,
        message: `${label} must be a whole number.`,
        code: 'INVALID_FIELD_VALUE',
      });
      continue;
    }
    const fieldBounds = bounds[field];
    if (fieldBounds?.min !== undefined && numeric < fieldBounds.min) {
      errors.push({
        field,
        message: `${label} must be at least ${fieldBounds.min}.`,
        code: 'OUT_OF_BOUNDS',
      });
    } else if (fieldBounds?.max !== undefined && numeric > fieldBounds.max) {
      errors.push({
        field,
        message: `${label} must be at most ${fieldBounds.max}.`,
        code: 'OUT_OF_BOUNDS',
      });
    }
  }

  if (draftFeeds.length === 0) {
    errors.push({
      field: 'feedIds',
      message: 'Add at least one feed before running the formulation.',
      code: 'EMPTY_FEED_LIST',
    });
  }

  const feedIds = draftFeeds.map((feed) => feed.feedId);
  if (new Set(feedIds).size !== feedIds.length) {
    errors.push({
      field: 'feedIds',
      message: 'This feed is already selected.',
      code: 'DUPLICATE_FEED_ID',
    });
  }

  return errors;
}

// -----------------------------------------------------------------------------
// Pure feed-selection helpers (extracted from ValidatedFormulationBuilder)
// -----------------------------------------------------------------------------

export interface DraftFeed {
  readonly id: number;
  readonly feedId: string;
  readonly name: string;
}

/** Checks whether a feed ID is already present in the draft list. */
export function isFeedAlreadySelected(
  draftFeeds: ReadonlyArray<DraftFeed>,
  feedId: string
): boolean {
  return draftFeeds.some((feed) => feed.feedId === feedId);
}

/**
 * Adds a feed to the draft list. Returns the new draft list, or null when the
 * feed ID is already selected (duplicate prevention). Never mutates input.
 */
export function addFeedToDraft(
  draftFeeds: ReadonlyArray<DraftFeed>,
  feedId: string,
  name: string,
  nextId: number
): { draftFeeds: DraftFeed[]; nextId: number } | null {
  if (isFeedAlreadySelected(draftFeeds, feedId)) return null;
  const newFeed: DraftFeed = { id: nextId, feedId, name };
  return {
    draftFeeds: [...draftFeeds, newFeed],
    nextId: nextId + 1,
  };
}

/** Removes a feed from the draft list by its internal draft id. Never mutates input. */
export function removeFeedFromDraft(draftFeeds: ReadonlyArray<DraftFeed>, id: number): DraftFeed[] {
  return draftFeeds.filter((feed) => feed.id !== id);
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
