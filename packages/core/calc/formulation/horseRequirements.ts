//==========================================================================================//
//  Formulation Domain — Horse Requirements / DFI Adapter (Phase 03)                       //
//  Pure adapter: resolveAnimalStatus() -> nutrientRequirement() -> dailyFeedIntake()      //
//  -> engine-facing HorseRequirementSnapshot. No normalization, LP, or solver logic.      //
//==========================================================================================//

import { nutrientRequirement } from "../requirements/resolver";
import type {
  NutrientRequirementEntry,
  NutrientRequirementInput,
  NutrientRequirementOutput,
} from "../requirements/types";
import { RequirementsProvider } from "../requirements/provider";
import { dailyFeedIntake } from "../consumption/workflow";
import type {
  DailyFeedIntakeInput,
  DailyFeedIntakeResult,
} from "../consumption/workflow";
import { resolveAnimalStatus } from "../animal-status/engine";
import type { AnimalStatusResultSuccess, Season } from "../animal-status/types";
import type { HorseParameters } from "../animal-status/horse/schema";
import type { TraceContext } from "../workflow/trace";
import { fatalError, warningError } from "./errors";
import type { FormulationErrorEntry, FormulationErrorCode } from "./errors";
import type {
  HorseReference,
  HorseRequirementSnapshot,
  HorseRequirementsAdapterResult,
  HorseRequirementsObservations,
  DfiObservation,
  RequirementObservation,
  RequirementsAdapterState,
  RequirementSemantics,
} from "./types";

// -----------------------------------------------------------------------------
// Adapter input / options
// -----------------------------------------------------------------------------

/** Default adapter input: an already-resolved status plus body weight. */
export interface HorseRequirementsAdapterInput {
  readonly statusResult: AnimalStatusResultSuccess;
  readonly weightKg: number;
}

/** Raw status input for the one-shot convenience wrapper. */
export type HorseStatusInput = HorseParameters & {
  readonly species: "horse";
  readonly season: Season;
  readonly weightKg: number;
};

export interface HorseRequirementsAdapterOptions {
  /** Optional custom requirements provider (defaults to the resolver default). */
  readonly provider?: RequirementsProvider;
  /** Optional upstream nutrient resolver override (default: nutrientRequirement). */
  readonly nutrientRequirementFn?: (
    input: NutrientRequirementInput,
    provider?: RequirementsProvider,
    traceContext?: TraceContext,
  ) => NutrientRequirementOutput;
  /** Optional upstream DFI resolver override (default: dailyFeedIntake). */
  readonly dailyFeedIntakeFn?: (
    input: DailyFeedIntakeInput,
    traceContext?: TraceContext,
  ) => DailyFeedIntakeResult;
  /** Optional trace context forwarded to upstream calls (observational only). */
  readonly traceContext?: TraceContext;
  /**
   * Synthetic-only semantics override for target/range/maximum fixtures.
   * Real integrations must omit this; the adapter never infers non-minimum
   * semantics for real data.
   */
  readonly syntheticSemanticsOverride?: {
    readonly cp?: RequirementSemantics;
    readonly de?: RequirementSemantics;
  };
}

// -----------------------------------------------------------------------------
// Result assembly helpers
// -----------------------------------------------------------------------------

function createDiagnostic(
  code: FormulationErrorCode,
  message: string,
  options: {
    readonly severity?: "fatal" | "error" | "warning";
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: FormulationErrorEntry["source"];
  } = {},
): FormulationErrorEntry {
  if (options.severity === "warning") {
    return warningError(code, message, {
      animalId: options.animalId,
      fieldPath: options.fieldPath,
      source: options.source,
    });
  }
  if (options.severity === "error") {
    return {
      code,
      severity: "error",
      animalId: options.animalId,
      fieldPath: options.fieldPath,
      message,
      blocksProgression: true,
      source: options.source,
    };
  }
  return fatalError(code, message, {
    animalId: options.animalId,
    fieldPath: options.fieldPath,
    source: options.source,
  });
}

function mapUpstreamCode(code: string | undefined): FormulationErrorCode {
  switch (code) {
    case "UNSUPPORTED_SPECIES":
      return "UNSUPPORTED_SPECIES";
    case "HORSE_STATUS_NOT_FOUND":
    case "UNSUPPORTED_HORSE_SCENARIO":
      return "UNSUPPORTED_HORSE_SCENARIO";
    case "INVALID_CONSUMPTION_WEIGHT":
      return "INVALID_REQUIREMENT_VALUE";
    case "INVALID_CONSUMPTION_RANGE":
      return "DFI_LOWER_GT_UPPER";
    case "MISSING_TOTAL_CONSUMPTION":
      return "MISSING_DFI_LOWER";
    case "MISSING_CP_REQUIREMENT":
    case "MISSING_DE_REQUIREMENT":
      return code;
    case "AMBIGUOUS_REQUIREMENT_SELECTION":
    case "UNKNOWN_REQUIREMENT_SEMANTICS":
    case "UNRESOLVED_MEASUREMENT_BASIS":
    case "UPSTREAM_DOMAIN_FAILURE":
    case "UPSTREAM_STATUS_FAILURE":
      return code;
    default:
      return "UPSTREAM_DOMAIN_FAILURE";
  }
}

function upstreamFailure(
  stage: string,
  code: string | undefined,
  message: string,
  statusId: string,
  source?: FormulationErrorEntry["source"],
): FormulationErrorEntry {
  const mapped = mapUpstreamCode(code);
  const suffix = code ? ` (upstream code: ${code})` : "";
  return createDiagnostic(
    mapped,
    `${stage} failed upstream: ${message}${suffix}`,
    {
      animalId: statusId,
      fieldPath: stage,
      source: { field: stage, value: code ?? message, ...source },
    },
  );
}

// -----------------------------------------------------------------------------
// Pure selection / classification helpers
// -----------------------------------------------------------------------------

export type RequirementSelectionResult =
  | {
      readonly ok: true;
      readonly entry: NutrientRequirementEntry;
      readonly note?: FormulationErrorEntry;
    }
  | { readonly ok: false; readonly diagnostic: FormulationErrorEntry };

/**
 * Documented selection rule: exact key "cp"/"de" wins; otherwise a unique
 * identity match is used with a non-blocking note; multiple identity matches
 * are ambiguous; no match is a missing-requirement diagnostic.
 */
export function selectRequirement(
  entries: ReadonlyMap<string, NutrientRequirementEntry>,
  nutrientKey: "cp" | "de",
): RequirementSelectionResult {
  const exact = entries.get(nutrientKey);
  if (exact) {
    return { ok: true, entry: exact };
  }

  const identityMatches = Array.from(entries.entries()).filter(
    ([key, entry]) => entry.identity === nutrientKey && key !== nutrientKey,
  );

  if (identityMatches.length === 1) {
    const [key, entry] = identityMatches[0]!;
    return {
      ok: true,
      entry,
      note: warningError(
        "NON_CANONICAL_REQUIREMENT_KEY",
        `No exact "${nutrientKey}" requirement entry; used the unique identity match "${key}".`,
        { fieldPath: `requirements.${nutrientKey}` },
      ),
    };
  }

  if (identityMatches.length > 1) {
    return {
      ok: false,
      diagnostic: createDiagnostic(
        "AMBIGUOUS_REQUIREMENT_SELECTION",
        `Multiple entries with identity "${nutrientKey}" and no exact "${nutrientKey}" entry; selection is ambiguous.`,
        { fieldPath: `requirements.${nutrientKey}` },
      ),
    };
  }

  return {
    ok: false,
    diagnostic: createDiagnostic(
      nutrientKey === "cp"
        ? "MISSING_CP_REQUIREMENT"
        : "MISSING_DE_REQUIREMENT",
      `Missing ${nutrientKey.toUpperCase()} requirement in the upstream result.`,
      { fieldPath: `requirements.${nutrientKey}` },
    ),
  };
}

export interface ClassifiedSemantics {
  readonly semantics: RequirementSemantics | "unresolved";
  readonly evidence: string;
}

/**
 * Classify requirement semantics. Real horse CP/DE are single daily totals
 * with minimum semantics (project audit Q2); the default is therefore
 * "minimum" with that evidence. Synthetic overrides preserve target/range/
 * maximum explicitly. Unknown strings resolve to "unresolved" (never guessed).
 */
export function classifyRequirement(
  semantics: RequirementSemantics | string | undefined,
  _nutrientKey: "cp" | "de",
  options: { readonly synthetic?: boolean } = {},
): ClassifiedSemantics {
  if (semantics === undefined) {
    return {
      semantics: "minimum",
      evidence: options.synthetic
        ? "Synthetic fixture: minimum defaulted because the fixture declares it."
        : "Horse CP/DE are single daily totals with minimum semantics (project audit Q2).",
    };
  }
  if (
    semantics === "minimum" ||
    semantics === "maximum" ||
    semantics === "range" ||
    semantics === "target"
  ) {
    return {
      semantics,
      evidence: options.synthetic
        ? "Synthetic fixture semantics override (test-only)."
        : "Declared requirement semantics.",
    };
  }
  return {
    semantics: "unresolved",
    evidence: `Unrecognized semantics "${String(semantics)}"; refusing to guess.`,
  };
}

// -----------------------------------------------------------------------------
// Pure requirement extraction
// -----------------------------------------------------------------------------

function isDailyTotalSourceUnit(
  nutrientKey: "cp" | "de",
  unit: string,
): boolean {
  if (nutrientKey === "cp") {
    return (
      unit === "g" || unit === "kg" || unit === "g/day" || unit === "kg/day"
    );
  }
  return unit === "Mcal/day" || unit === "Mcal";
}

function toDailyTotalUnit(nutrientKey: "cp" | "de", unit: string): string {
  if (nutrientKey === "cp") {
    if (unit === "g") return "g/day";
    if (unit === "kg") return "kg/day";
    return unit;
  }
  return unit === "Mcal" ? "Mcal/day" : unit;
}

function isDailyTotalReportedUnit(
  nutrientKey: "cp" | "de",
  unit: string,
): boolean {
  if (nutrientKey === "cp") {
    return unit === "g/day" || unit === "kg/day";
  }
  return unit === "Mcal/day";
}

export interface AdaptRequirementOptions {
  readonly semanticsOverride?: RequirementSemantics;
  readonly sourceLabel: string;
}

export type AdaptRequirementResult =
  | { readonly observation: RequirementObservation }
  | { readonly diagnostic: FormulationErrorEntry };

/** Purely adapt one selected requirement entry into an observation. */
export function adaptRequirementEntry(
  entry: NutrientRequirementEntry,
  nutrientKey: "cp" | "de",
  options: AdaptRequirementOptions,
): AdaptRequirementResult {
  const classified = classifyRequirement(
    options.semanticsOverride,
    nutrientKey,
    { synthetic: Boolean(options.semanticsOverride) },
  );
  if (classified.semantics === "unresolved") {
    return {
      diagnostic: createDiagnostic(
        "UNKNOWN_REQUIREMENT_SEMANTICS",
        `${nutrientKey.toUpperCase()} semantics unresolved: ${classified.evidence}`,
        { fieldPath: `requirements.${nutrientKey}.semantics` },
      ),
    };
  }

  const hasSource =
    typeof entry.sourceValue === "number" &&
    typeof entry.sourceUnit === "string";
  const sourceValue = hasSource ? entry.sourceValue : undefined;
  const sourceUnit = hasSource ? entry.sourceUnit : undefined;

  let value: number;
  let unit: string;
  let timeBasis: "dailyTotal" | "unknown";
  let normalization: string;

  if (hasSource && sourceValue !== undefined && sourceUnit !== undefined) {
    if (!isDailyTotalSourceUnit(nutrientKey, sourceUnit)) {
      return {
        diagnostic: createDiagnostic(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `${nutrientKey.toUpperCase()} source unit "${sourceUnit}" is not a daily-total unit; refusing to treat it as a daily total.`,
          { fieldPath: `requirements.${nutrientKey}.sourceUnit` },
        ),
      };
    }
    value = sourceValue;
    unit = toDailyTotalUnit(nutrientKey, sourceUnit);
    timeBasis = "dailyTotal";
    normalization = `Preserved original daily total ${sourceValue} ${sourceUnit}; reported as ${entry.value} ${entry.unit} (reporting unit ${unit}).`;
  } else if (isDailyTotalReportedUnit(nutrientKey, entry.unit)) {
    value = entry.value;
    unit = entry.unit;
    timeBasis = "dailyTotal";
    normalization = `No source value/unit declared; used reported daily total ${entry.value} ${entry.unit}.`;
  } else {
    return {
      diagnostic: createDiagnostic(
        "UNRESOLVED_MEASUREMENT_BASIS",
        `${nutrientKey.toUpperCase()} has no source value/unit and the reported unit "${entry.unit}" does not declare a daily total; refusing to guess.`,
        { fieldPath: `requirements.${nutrientKey}` },
      ),
    };
  }

  if (!Number.isFinite(value) || value < 0) {
    return {
      diagnostic: createDiagnostic(
        "NON_FINITE_NUMERIC_VALUE",
        `${nutrientKey.toUpperCase()} daily total must be a finite non-negative number, received ${value}.`,
        { fieldPath: `requirements.${nutrientKey}.value` },
      ),
    };
  }

  return {
    observation: {
      nutrientKey,
      semantics: classified.semantics,
      value,
      unit,
      reportedValue: entry.value,
      reportedUnit: entry.unit,
      sourceValue,
      sourceUnit,
      normalization,
      basis: entry.basis,
      timeBasis,
      semanticEvidence: classified.evidence,
      identity: entry.identity,
      source: options.sourceLabel,
      diagnostics: [],
    },
  };
}

// -----------------------------------------------------------------------------
// Pure DFI extraction
// -----------------------------------------------------------------------------

export function validateDfiBounds(
  lower: number,
  upper: number,
): FormulationErrorEntry | undefined {
  if (!Number.isFinite(lower) || !Number.isFinite(upper)) {
    return createDiagnostic(
      "NON_FINITE_NUMERIC_VALUE",
      `DFI bounds must be finite, received lower=${lower}, upper=${upper}.`,
      { fieldPath: "dfi" },
    );
  }
  if (lower < 0 || upper < 0) {
    return createDiagnostic(
      "NEGATIVE_QUANTITY_OR_ANALYSIS",
      `DFI bounds must be non-negative, received lower=${lower}, upper=${upper}.`,
      { fieldPath: "dfi" },
    );
  }
  if (lower > upper) {
    return createDiagnostic(
      "DFI_LOWER_GT_UPPER",
      `DFI lower bound ${lower} exceeds upper bound ${upper}.`,
      { fieldPath: "dfi" },
    );
  }
  return undefined;
}

/** Purely adapt a successful dailyFeedIntake() result into a DFI observation. */
export function adaptDfi(
  result: DailyFeedIntakeResult,
  statusId: string,
  weightKg: number,
  sourceLabel: string,
): { observation?: DfiObservation; diagnostics: FormulationErrorEntry[] } {
  const diagnostics: FormulationErrorEntry[] = [];
  const lower = result.dailyFeedIntake.lowEnd as number | null | undefined;
  const upper = result.dailyFeedIntake.highEnd as number | null | undefined;

  if (lower === null || lower === undefined) {
    diagnostics.push(
      createDiagnostic("MISSING_DFI_LOWER", "DFI lower bound is missing.", {
        fieldPath: "dfi.lowEnd",
      }),
    );
    return { observation: undefined, diagnostics };
  }
  if (upper === null || upper === undefined) {
    diagnostics.push(
      createDiagnostic("MISSING_DFI_UPPER", "DFI upper bound is missing.", {
        fieldPath: "dfi.highEnd",
      }),
    );
    return { observation: undefined, diagnostics };
  }

  const invalid = validateDfiBounds(lower, upper);
  if (invalid) {
    diagnostics.push(invalid);
    return { observation: undefined, diagnostics };
  }

  return {
    observation: {
      species: "horse",
      statusId,
      weightKg,
      consumptionRange: {
        lowEnd: result.consumptionRange.lowEnd,
        highEnd: result.consumptionRange.highEnd,
        unit: "%",
      },
      dailyFeedIntake: {
        lowEnd: result.dailyFeedIntake.lowEnd,
        highEnd: result.dailyFeedIntake.highEnd,
        unit: "kg/day",
      },
      basis: "asFed",
      basisEvidence:
        "Q1: horse DFI is % body weight -> kg/day as-fed; calculateDailyFeedIntake() performs no DM conversion.",
      source: sourceLabel,
      diagnostics,
    },
    diagnostics,
  };
}

// -----------------------------------------------------------------------------
// Upstream orchestration
// -----------------------------------------------------------------------------

function callNutrientRequirement(
  statusId: string,
  weightKg: number,
  options: HorseRequirementsAdapterOptions,
): NutrientRequirementOutput {
  try {
    return (options.nutrientRequirementFn ?? nutrientRequirement)(
      { species: "horse", status: statusId, weightKg },
      options.provider,
      options.traceContext,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code =
      error instanceof Error && "code" in error
        ? String((error as { code: unknown }).code)
        : undefined;
    return { ok: false, code: code ?? "UPSTREAM_THROW", message, details: {} };
  }
}

function callDailyFeedIntake(
  statusId: string,
  weightKg: number,
  options: HorseRequirementsAdapterOptions,
): { result?: DailyFeedIntakeResult; diagnostic?: FormulationErrorEntry } {
  try {
    const result = (options.dailyFeedIntakeFn ?? dailyFeedIntake)(
      { species: "horse", status: statusId, weightKg },
      options.traceContext,
    );
    return { result };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code =
      error instanceof Error && "code" in error
        ? String((error as { code: unknown }).code)
        : undefined;
    return {
      diagnostic: upstreamFailure("dailyFeedIntake", code, message, statusId),
    };
  }
}

export interface AdaptRequirementsResult {
  readonly observations: HorseRequirementsObservations;
  readonly diagnostics: FormulationErrorEntry[];
}

/** Adapt a nutrientRequirement() output into CP/DE observations. */
export function adaptRequirements(
  output: NutrientRequirementOutput,
  statusId: string,
  options: HorseRequirementsAdapterOptions = {},
): AdaptRequirementsResult {
  const diagnostics: FormulationErrorEntry[] = [];
  const observations: HorseRequirementsObservations = {};

  if (!output.ok) {
    diagnostics.push(
      upstreamFailure(
        "nutrientRequirement",
        output.code,
        output.message,
        statusId,
        { dataset: "requirements" },
      ),
    );
    return { observations, diagnostics };
  }

  const sourceLabel = `nutrientRequirement() [${output.result.source.format} ${output.result.source.file}]`;
  const overrides = options.syntheticSemanticsOverride;

  for (const nutrientKey of ["cp", "de"] as const) {
    const selection = selectRequirement(
      output.result.requirements,
      nutrientKey,
    );
    if (!selection.ok) {
      diagnostics.push(selection.diagnostic);
      continue;
    }
    if (selection.note) diagnostics.push(selection.note);

    const adapted = adaptRequirementEntry(selection.entry, nutrientKey, {
      semanticsOverride: overrides?.[nutrientKey],
      sourceLabel,
    });
    if ("diagnostic" in adapted) {
      diagnostics.push(adapted.diagnostic);
    } else {
      observations[nutrientKey] = adapted.observation;
    }
  }

  return { observations, diagnostics };
}

// -----------------------------------------------------------------------------
// Result construction
// -----------------------------------------------------------------------------

function requirementFromObservation(
  observation: RequirementObservation,
): HorseRequirementSnapshot["cp"] {
  if (observation.semantics === "unresolved") {
    // Unreachable: adaptRequirementEntry rejects unresolved semantics.
    return { kind: "missing" };
  }
  return {
    semantics: observation.semantics,
    value: observation.value,
    unit: observation.unit,
    basis: observation.basis,
    source: observation.source,
  };
}

function buildSnapshot(
  horse: HorseReference,
  observations: HorseRequirementsObservations,
  state: RequirementsAdapterState,
  diagnostics: FormulationErrorEntry[],
): HorseRequirementSnapshot {
  const dfi = observations.dfi;
  return {
    horse,
    cp: observations.cp
      ? requirementFromObservation(observations.cp)
      : { kind: "missing" },
    de: observations.de
      ? requirementFromObservation(observations.de)
      : { kind: "missing" },
    dfiLower: dfi
      ? {
          semantics: "minimum",
          value: dfi.dailyFeedIntake.lowEnd,
          unit: "kg/day",
          source: dfi.source,
        }
      : { kind: "missing" },
    dfiUpper: dfi
      ? {
          semantics: "maximum",
          value: dfi.dailyFeedIntake.highEnd,
          unit: "kg/day",
          source: dfi.source,
        }
      : { kind: "missing" },
    source:
      "horse-requirements adapter (nutrientRequirement + dailyFeedIntake)",
    state,
    diagnostics,
    observations,
  };
}

// -----------------------------------------------------------------------------
// Public adapter
// -----------------------------------------------------------------------------

/**
 * Adapt a resolved horse status plus body weight into a horse requirements
 * snapshot. The default path never re-resolves animal status.
 *
 * Result states:
 * - complete: CP, DE, and both DFI bounds obtained and valid.
 * - partial: at least one observation preserved, but a blocking diagnostic exists.
 * - failed: no usable observations; no snapshot is returned.
 *
 * Missing values are explicit `Missing`; never zero-filled. No normalization,
 * LP, or solver logic is performed here.
 */
export function adaptHorseRequirements(
  input: HorseRequirementsAdapterInput,
  options: HorseRequirementsAdapterOptions = {},
): HorseRequirementsAdapterResult {
  const statusId = input.statusResult.statusId;
  const weightKg = input.weightKg;
  const observations: HorseRequirementsObservations = {};
  const diagnostics: FormulationErrorEntry[] = [];

  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    diagnostics.push(
      createDiagnostic(
        "INVALID_REQUIREMENT_VALUE",
        `Body weight must be a finite positive number, received ${weightKg}.`,
        { animalId: statusId, fieldPath: "weightKg" },
      ),
    );
    return { state: "failed", observations, diagnostics };
  }

  const requirements = adaptRequirements(
    callNutrientRequirement(statusId, weightKg, options),
    statusId,
    options,
  );
  diagnostics.push(...requirements.diagnostics);
  if (requirements.observations.cp)
    observations.cp = requirements.observations.cp;
  if (requirements.observations.de)
    observations.de = requirements.observations.de;

  const dfi = callDailyFeedIntake(statusId, weightKg, options);
  if (dfi.diagnostic) {
    diagnostics.push(dfi.diagnostic);
  } else if (dfi.result) {
    const adapted = adaptDfi(
      dfi.result,
      statusId,
      weightKg,
      `dailyFeedIntake() [status ${statusId}, ${weightKg} kg]`,
    );
    diagnostics.push(...adapted.diagnostics);
    if (adapted.observation) observations.dfi = adapted.observation;
  }

  const horse: HorseReference = {
    species: "horse",
    statusId,
    weightKg,
    source: "resolveAnimalStatus()",
  };

  const hasAny = Boolean(
    observations.cp || observations.de || observations.dfi,
  );
  const allPresent = Boolean(
    observations.cp && observations.de && observations.dfi,
  );
  const blocking = diagnostics.some((d) => d.blocksProgression);

  let state: RequirementsAdapterState;
  if (!hasAny) {
    state = "failed";
  } else if (allPresent && !blocking) {
    state = "complete";
  } else {
    state = "partial";
  }

  if (state === "failed") {
    return { state: "failed", horse, observations, diagnostics };
  }

  const snapshot = buildSnapshot(horse, observations, state, diagnostics);
  const frozenResult = Object.freeze({
    state,
    horse,
    snapshot,
    observations,
    diagnostics,
  }) as HorseRequirementsAdapterResult;
  return frozenResult;
}

/**
 * One-shot convenience wrapper: resolves animal status once, then delegates to
 * `adaptHorseRequirements()` with the same options. The default adapter path
 * (pre-resolved status) does not call resolveAnimalStatus().
 */
export function adaptHorseRequirementsFromStatusInput(
  input: HorseStatusInput,
  options: HorseRequirementsAdapterOptions = {},
): HorseRequirementsAdapterResult {
  const statusResult = resolveAnimalStatus(input, options.traceContext);
  if (!statusResult.success) {
    return {
      state: "failed",
      observations: {},
      diagnostics: [
        createDiagnostic(
          "UPSTREAM_STATUS_FAILURE",
          `Animal status resolution failed: ${statusResult.message}`,
          {
            animalId: statusResult.species,
            fieldPath: "resolveAnimalStatus",
            source: { field: "resolveAnimalStatus", value: statusResult.code },
          },
        ),
      ],
    };
  }
  return adaptHorseRequirements(
    { statusResult, weightKg: input.weightKg },
    options,
  );
}
