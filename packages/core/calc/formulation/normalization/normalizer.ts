//==========================================================================================//
//  Formulation Domain — Phase 06 As-Fed Normalization                                      //
//  normalizeFormulationRequest(request): normalized as-fed input or a diagnostic failure.  //
//  Read-only, deterministic, pure; calls Phase 05 as the single readiness gate.             //
//  No solver, LP, objective, upstream calls, legacy imports, or DM conversion.             //
//==========================================================================================//

import type {
  ClassifiedFeedRecord,
  NutrientSourceDescriptor,
} from "../classification";
import {
  fatalError,
  warningError,
  type FormulationErrorCode,
  type FormulationErrorEntry,
} from "../errors";
import { requiresDmForNormalization } from "../policy";
import { collectDiagnostics } from "../validation/diagnostics";
import { validateFormulationRequest } from "../validation/validate";
import type { FormulationValidationResult } from "../validation/types";
import type { FormulationRequest } from "../requestAssembly";
import type {
  HorseReference,
  HorseRequirementSnapshot,
  Missing,
  NormalizedCPCoefficient,
  NormalizedDECoefficient,
  NormalizedFormulationInput,
  NormalizationTraceability,
  Requirement,
} from "../types";
import {
  cpToGPerKgAsFed,
  deToMcalPerKgAsFed,
  isDmFractionUsable,
  NORMALIZED_UNITS,
  NormalizationConversionError,
} from "./units";
import type {
  FormulationNormalizationResult,
  NormalizationMetadata,
} from "./types";
import { FORMULATION_NORMALIZER_VERSION } from "./types";

// -----------------------------------------------------------------------------
// Public API
// -----------------------------------------------------------------------------

/**
 * Normalize a validated Phase 04 request to the canonical Phase 06 basis:
 * kg/day as-fed, CP in g/kg as-fed, DE in Mcal/kg as-fed, and daily-total
 * CP/DE requirements in g/day and Mcal/day.
 *
 * The Phase 05 validator is the single readiness gate. If it is not ready, this
 * function returns `ok: false` with `normalized: null`; it never bypasses Phase
 * 05, zero-fills missing data, rounds/clamps, or mutates the request. Explicit
 * `kgDMPerDay` is rejected because DM-basis/ration-DM normalization is deferred.
 */
export function normalizeFormulationRequest(
  request: FormulationRequest,
): FormulationNormalizationResult {
  const validation = validateFormulationRequest(request);
  if (
    !validation.ok ||
    validation.completeness !== "complete" ||
    validation.blocking.length > 0
  ) {
    return failure(
      validation,
      [],
      buildMetadata(request, validation.completeness),
      validation.stoppedEarly,
      validation.stoppedAtCode,
    );
  }

  const declared = request.settings?.quantityBasis;

  if (requiresDmForNormalization(request.settings)) {
    const entry = fatalError(
      "UNSUPPORTED_QUANTITY_BASIS",
      'quantityBasis "kgDMPerDay" is not supported by Phase 06; DM-basis/ration-DM normalization is deferred.',
      {
        fieldPath: "settings.quantityBasis",
        source: { value: declared },
      },
    );
    return failure(
      validation,
      [entry],
      buildMetadata(request, validation.completeness),
      false,
      "UNSUPPORTED_QUANTITY_BASIS",
    );
  }

  const warnings: FormulationErrorEntry[] = [];
  if (declared === undefined) {
    warnings.push(
      warningError(
        "QUANTITY_BASIS_NOT_DECLARED",
        "quantityBasis was omitted; Phase 06 uses the canonical as-fed basis (kg/day as-fed).",
        { fieldPath: "settings.quantityBasis" },
      ),
    );
  }

  const feeds: Array<{
    itemId: string;
    feedId: string;
    displayName?: string;
  }> = [];
  const cpCoefficients: NormalizedCPCoefficient[] = [];
  const deCoefficients: NormalizedDECoefficient[] = [];
  const traceability: NormalizationTraceability[] = [];
  let conversionOperationCount = 0;

  for (let index = 0; index < request.selectedFeeds.length; index += 1) {
    const selection = request.selectedFeeds[index]!;
    const feed = selection.feed;
    const itemId = selection.itemId;
    const feedId = feed.identity.feedId;
    const displayName = feed.identity.displayName;

    feeds.push(
      displayName === undefined
        ? { itemId, feedId }
        : { itemId, feedId, displayName },
    );

    const cp = normalizeFeedNutrient(
      feed.cp,
      "cp",
      feed,
      itemId,
      index,
      NORMALIZED_UNITS.cp,
    );
    if (!cp.ok) {
      return failure(
        validation,
        [cp.entry, ...warnings],
        buildMetadata(
          request,
          validation.completeness,
          conversionOperationCount,
          feeds.length,
        ),
        false,
        cp.entry.code,
      );
    }

    const de = normalizeFeedNutrient(
      feed.de,
      "de",
      feed,
      itemId,
      index,
      NORMALIZED_UNITS.de,
    );
    if (!de.ok) {
      return failure(
        validation,
        [de.entry, ...warnings],
        buildMetadata(
          request,
          validation.completeness,
          conversionOperationCount,
          feeds.length,
        ),
        false,
        de.entry.code,
      );
    }

    cpCoefficients.push({
      feedId,
      itemId,
      value: cp.value,
      unit: "g/kg",
      basis: "asFed",
      traceability: cp.traceability,
    });
    deCoefficients.push({
      feedId,
      itemId,
      value: de.value,
      unit: "Mcal/kg",
      basis: "asFed",
      traceability: de.traceability,
    });
    traceability.push(cp.traceability, de.traceability);
    if (cp.converted) conversionOperationCount += 1;
    if (de.converted) conversionOperationCount += 1;
  }

  const snapshot = request.horse.snapshot;
  const snapshotCheck = assertHorseSnapshot(snapshot, request);
  if (snapshotCheck !== undefined) {
    return failure(
      validation,
      [snapshotCheck, ...warnings],
      buildMetadata(
        request,
        validation.completeness,
        conversionOperationCount,
        feeds.length,
      ),
      false,
      snapshotCheck.code,
    );
  }
  const safeSnapshot = snapshot as HorseRequirementSnapshot;

  const cpRequirement = safeSnapshot.cp as Requirement<number>;
  const deRequirement = safeSnapshot.de as Requirement<number>;
  const dfiLower = safeSnapshot.dfiLower as Requirement<number>;
  const dfiUpper = safeSnapshot.dfiUpper as Requirement<number>;

  const horseReference = request.horse.horse as HorseReference;
  const cpRequirementOutput: Requirement<number> = {
    semantics: cpRequirement.semantics,
    value: cpRequirement.value,
    unit: cpRequirement.unit,
    ...(cpRequirement.basis !== undefined
      ? { basis: cpRequirement.basis }
      : {}),
    ...(cpRequirement.source !== undefined
      ? { source: cpRequirement.source }
      : {}),
  };
  const deRequirementOutput: Requirement<number> = {
    semantics: deRequirement.semantics,
    value: deRequirement.value,
    unit: deRequirement.unit,
    ...(deRequirement.basis !== undefined
      ? { basis: deRequirement.basis }
      : {}),
    ...(deRequirement.source !== undefined
      ? { source: deRequirement.source }
      : {}),
  };

  const cpRequirementTraceability = requirementTraceability(
    cpRequirement,
    "cp",
    NORMALIZED_UNITS.cpRequirement,
    request,
  );
  const deRequirementTraceability = requirementTraceability(
    deRequirement,
    "de",
    NORMALIZED_UNITS.deRequirement,
    request,
  );

  const dfiLowerTraceability = dfiTraceability(dfiLower, "minimum", request);
  const dfiUpperTraceability = dfiTraceability(dfiUpper, "maximum", request);

  const dfiLowerBound: NormalizedFormulationInput["dfiLower"] = {
    value: dfiLower.value,
    unit: "kg/day",
    basis: "asFed",
    semantics: "minimum",
    traceability: dfiLowerTraceability,
  };
  const dfiUpperBound: NormalizedFormulationInput["dfiUpper"] = {
    value: dfiUpper.value,
    unit: "kg/day",
    basis: "asFed",
    semantics: "maximum",
    traceability: dfiUpperTraceability,
  };

  const normalized: NormalizedFormulationInput = deepFreeze({
    horse: {
      species: horseReference.species,
      statusId: horseReference.statusId,
      weightKg: horseReference.weightKg,
      ...(horseReference.source !== undefined
        ? { source: horseReference.source }
        : {}),
    },
    quantityBasis: "kgAsFedPerDay",
    feeds,
    cpCoefficients,
    deCoefficients,
    dfiLower: dfiLowerBound,
    dfiUpper: dfiUpperBound,
    cpRequirement: cpRequirementOutput,
    deRequirement: deRequirementOutput,
    traceability: [
      ...traceability,
      cpRequirementTraceability,
      deRequirementTraceability,
      dfiLowerTraceability,
      dfiUpperTraceability,
    ],
  });

  const diagnostics = collectDiagnostics(validation.diagnostics, warnings);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  if (blocking.length > 0) {
    return failure(
      validation,
      [...warnings],
      buildMetadata(
        request,
        validation.completeness,
        conversionOperationCount,
        feeds.length,
      ),
      false,
      blocking[0]!.code,
    );
  }

  return {
    ok: true,
    normalized,
    diagnostics,
    blocking: [],
    warnings: diagnostics.filter((entry) => !entry.blocksProgression),
    metadata: {
      ...buildMetadata(
        request,
        "complete",
        conversionOperationCount,
        feeds.length,
      ),
      coefficientCount: feeds.length,
    },
    stoppedEarly: false,
  };
}

// -----------------------------------------------------------------------------
// Per-feed normalization
// -----------------------------------------------------------------------------

interface NormalizedNutrientValue {
  readonly ok: true;
  readonly value: number;
  readonly traceability: NormalizationTraceability;
  /** True when a unit conversion (not just a basis/unit passthrough) ran. */
  readonly converted: boolean;
}

interface NormalizedNutrientFailure {
  readonly ok: false;
  readonly entry: FormulationErrorEntry;
}

type NormalizedNutrientOutcome =
  NormalizedNutrientValue | NormalizedNutrientFailure;

function normalizeFeedNutrient(
  descriptor: NutrientSourceDescriptor,
  nutrient: "cp" | "de",
  feed: ClassifiedFeedRecord,
  itemId: string,
  index: number,
  targetUnit: "g/kg" | "Mcal/kg",
): NormalizedNutrientOutcome {
  const feedId = feed.identity.feedId;
  const fieldPath = `selectedFeeds[${index}].feed.${nutrient}`;
  const fail = (
    code: FormulationErrorCode,
    message: string,
    source?: FormulationErrorEntry["source"],
  ): NormalizedNutrientFailure => ({
    ok: false,
    entry: fatalError(code, message, { feedId, fieldPath, source }),
  });

  if (descriptor == null || typeof descriptor !== "object") {
    return fail(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `${nutrient.toUpperCase()} analysis descriptor is missing.`,
    );
  }
  if (descriptor.status !== "present") {
    return fail(
      nutrient === "cp"
        ? "MISSING_FEED_CP_ANALYSIS"
        : "MISSING_FEED_DE_ANALYSIS",
      `${nutrient.toUpperCase()} analysis is ${descriptor.status}.`,
    );
  }

  const value = descriptor.value;
  const unit = descriptor.unit;
  const basis = descriptor.basis;

  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return fail(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `${nutrient.toUpperCase()} analysis value must be a finite non-negative number, received ${JSON.stringify(value)}.`,
    );
  }
  if (typeof unit !== "string" || unit.trim() === "") {
    return fail(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      `${nutrient.toUpperCase()} analysis unit is missing or empty.`,
    );
  }
  if (basis !== "asFed" && basis !== "DM") {
    return fail(
      "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
      `${nutrient.toUpperCase()} analysis basis is missing or unsupported: ${JSON.stringify(basis)}.`,
    );
  }
  if (basis === "DM") {
    const dm = feed.dryMatter;
    const dmPresent =
      dm != null &&
      typeof dm === "object" &&
      dm.status === "present" &&
      typeof dm.value === "number" &&
      isDmFractionUsable(dm.value, dm.unit ?? "");
    if (!dmPresent) {
      return fail(
        "MISSING_DM_FOR_NORMALIZATION",
        `Feed "${feedId}" ${nutrient.toUpperCase()} is DM-basis and its DM analysis is missing, zero, or unusable; as-fed conversion requires a usable DM fraction.`,
        { field: fieldPath, value: basis },
      );
    }
    return fail(
      "NORMALIZATION_BASIS_CONFLICT",
      `Feed "${feedId}" ${nutrient.toUpperCase()} is DM-basis, but Phase 06 emits as-fed coefficients; DM-to-as-fed conversion is deferred.`,
      { field: fieldPath, value: basis },
    );
  }

  let converted: boolean;
  let valueOut: number;
  try {
    if (nutrient === "cp") {
      valueOut = cpToGPerKgAsFed(value, unit);
      converted = unit !== NORMALIZED_UNITS.cp;
    } else {
      valueOut = deToMcalPerKgAsFed(value, unit);
      converted = unit !== NORMALIZED_UNITS.de;
    }
  } catch (error) {
    if (error instanceof NormalizationConversionError) {
      return fail(error.code, error.message, { field: fieldPath, value });
    }
    throw error;
  }

  const transform =
    nutrient === "cp"
      ? unit === NORMALIZED_UNITS.cp
        ? "as-fed CP passthrough"
        : `as-fed ${unit} → g/kg as-fed`
      : unit === NORMALIZED_UNITS.de
        ? "as-fed DE passthrough"
        : `as-fed ${unit} → Mcal/kg as-fed`;

  return {
    ok: true,
    value: valueOut,
    traceability: {
      originalValue: value,
      originalUnit: unit,
      originalBasis: basis,
      normalizedValue: valueOut,
      normalizedUnit: targetUnit,
      normalizedBasis: "asFed",
      feedId,
      itemId,
      fieldPath,
      source: descriptor.source ?? feed.identity.sourceRef,
      transform,
    },
    converted,
  };
}

// -----------------------------------------------------------------------------
// Horse snapshot guards
// -----------------------------------------------------------------------------

function assertHorseSnapshot(
  snapshot: HorseRequirementSnapshot | undefined,
  request: { readonly horse: { readonly observations: unknown } },
): FormulationErrorEntry | undefined {
  if (snapshot == null || typeof snapshot !== "object") {
    return fatalError(
      "INCOMPLETE_HORSE_SNAPSHOT",
      "Horse requirement snapshot is missing.",
      {
        fieldPath: "horse.snapshot",
      },
    );
  }
  const cp = assertDailyRequirement(
    snapshot.cp,
    "cp",
    NORMALIZED_UNITS.cpRequirement,
    "minimum",
  );
  if (cp !== undefined) return cp;
  const de = assertDailyRequirement(
    snapshot.de,
    "de",
    NORMALIZED_UNITS.deRequirement,
    "minimum",
  );
  if (de !== undefined) return de;
  const lower = assertDfiBound(snapshot.dfiLower, "minimum");
  if (lower !== undefined) return lower;
  return assertDfiBound(snapshot.dfiUpper, "maximum");
}

function isMissingRequirement(value: unknown): value is Missing {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as Missing).kind === "missing"
  );
}

function assertDailyRequirement(
  requirement: Requirement<number> | Missing,
  nutrient: "cp" | "de",
  expectedUnit: string,
  expectedSemantics: "minimum" | "maximum",
): FormulationErrorEntry | undefined {
  if (isMissingRequirement(requirement)) {
    return fatalError(
      nutrient === "cp"
        ? "UNRESOLVED_CP_REQUIREMENT"
        : "UNRESOLVED_DE_REQUIREMENT",
      `${nutrient.toUpperCase()} requirement is unresolved in the snapshot.`,
      { fieldPath: `horse.snapshot.${nutrient}` },
    );
  }
  if (requirement.semantics !== expectedSemantics) {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `${nutrient.toUpperCase()} requirement semantics must be "${expectedSemantics}", received "${requirement.semantics}".`,
      {
        fieldPath: `horse.snapshot.${nutrient}.semantics`,
        source: { value: requirement.semantics },
      },
    );
  }
  if (requirement.unit !== expectedUnit) {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `${nutrient.toUpperCase()} requirement unit must be "${expectedUnit}", received "${requirement.unit}".`,
      {
        fieldPath: `horse.snapshot.${nutrient}.unit`,
        source: { value: requirement.unit },
      },
    );
  }
  if (requirement.basis !== undefined && requirement.basis !== "asFed") {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `${nutrient.toUpperCase()} requirement basis must be "asFed" or undefined, received "${requirement.basis}".`,
      {
        fieldPath: `horse.snapshot.${nutrient}.basis`,
        source: { value: requirement.basis },
      },
    );
  }
  if (!Number.isFinite(requirement.value) || requirement.value < 0) {
    return fatalError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `${nutrient.toUpperCase()} requirement value must be a finite non-negative number, received ${JSON.stringify(requirement.value)}.`,
      { fieldPath: `horse.snapshot.${nutrient}.value` },
    );
  }
  return undefined;
}

function assertDfiBound(
  requirement: Requirement<number> | Missing,
  expectedSemantics: "minimum" | "maximum",
): FormulationErrorEntry | undefined {
  if (isMissingRequirement(requirement)) {
    return fatalError(
      expectedSemantics === "minimum"
        ? "UNRESOLVED_DFI_LOWER"
        : "UNRESOLVED_DFI_UPPER",
      `DFI ${expectedSemantics} bound is unresolved in the snapshot.`,
      {
        fieldPath:
          expectedSemantics === "minimum"
            ? "horse.snapshot.dfiLower"
            : "horse.snapshot.dfiUpper",
      },
    );
  }
  if (requirement.semantics !== expectedSemantics) {
    return fatalError(
      "INCONSISTENT_REQUIREMENT_OBSERVATION",
      `DFI bound semantics must be "${expectedSemantics}", received "${requirement.semantics}".`,
      {
        fieldPath: `horse.snapshot.dfi${
          expectedSemantics === "minimum" ? "Lower" : "Upper"
        }.semantics`,
        source: { value: requirement.semantics },
      },
    );
  }
  if (requirement.unit !== "kg/day") {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `DFI bound unit must be "kg/day", received "${requirement.unit}".`,
      {
        fieldPath: `horse.snapshot.dfi${
          expectedSemantics === "minimum" ? "Lower" : "Upper"
        }.unit`,
        source: { value: requirement.unit },
      },
    );
  }
  if (requirement.basis !== undefined && requirement.basis !== "asFed") {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `DFI bound basis must be "asFed" or undefined, received "${requirement.basis}".`,
      {
        fieldPath: `horse.snapshot.dfi${
          expectedSemantics === "minimum" ? "Lower" : "Upper"
        }.basis`,
        source: { value: requirement.basis },
      },
    );
  }
  if (!Number.isFinite(requirement.value) || requirement.value < 0) {
    return fatalError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `DFI bound value must be a finite non-negative number, received ${JSON.stringify(requirement.value)}.`,
      {
        fieldPath: `horse.snapshot.dfi${
          expectedSemantics === "minimum" ? "Lower" : "Upper"
        }.value`,
      },
    );
  }
  return undefined;
}

function requirementTraceability(
  requirement: Requirement<number>,
  nutrient: "cp" | "de",
  targetUnit: string,
  request: { readonly horse: { readonly observations: unknown } },
): NormalizationTraceability {
  const observation = (
    request.horse.observations as Record<string, unknown> | undefined
  )?.[nutrient];
  return {
    originalValue: requirement.value,
    originalUnit: requirement.unit,
    originalBasis: requirement.basis ?? "asFed",
    normalizedValue: requirement.value,
    normalizedUnit: targetUnit,
    normalizedBasis: "asFed",
    feedId: "horse",
    itemId: "horse",
    fieldPath: `horse.snapshot.${nutrient}`,
    source:
      requirement.source ??
      (observation as { readonly source?: string } | undefined)?.source ??
      "horse requirements",
    transform:
      nutrient === "cp"
        ? "daily-total CP passthrough (g/day)"
        : "daily-total DE passthrough (Mcal/day)",
    evidence:
      observation && typeof observation === "object"
        ? `observation value=${(observation as { readonly value?: unknown }).value}`
        : undefined,
  };
}

function dfiTraceability(
  requirement: Requirement<number>,
  semantics: "minimum" | "maximum",
  request: { readonly horse: { readonly observations: unknown } },
): NormalizationTraceability {
  const observations = request.horse.observations as
    { readonly dfi?: unknown } | undefined;
  const dfi = observations?.dfi;
  const consumption =
    dfi != null && typeof dfi === "object"
      ? (dfi as { readonly consumptionRange?: unknown }).consumptionRange
      : undefined;
  const daily =
    dfi != null && typeof dfi === "object"
      ? (dfi as { readonly dailyFeedIntake?: unknown }).dailyFeedIntake
      : undefined;
  const evidence =
    consumption != null && daily != null
      ? `consumptionRange=${JSON.stringify(consumption)}; dailyFeedIntake=${JSON.stringify(daily)}`
      : undefined;
  return {
    originalValue: requirement.value,
    originalUnit: requirement.unit,
    originalBasis: "asFed",
    normalizedValue: requirement.value,
    normalizedUnit: "kg/day",
    normalizedBasis: "asFed",
    feedId: "horse",
    itemId: "horse",
    fieldPath:
      semantics === "minimum"
        ? "horse.snapshot.dfiLower"
        : "horse.snapshot.dfiUpper",
    source:
      requirement.source ??
      (dfi != null && typeof dfi === "object"
        ? (dfi as { readonly source?: string }).source
        : undefined) ??
      "horse DFI observation",
    transform: `as-fed DFI ${semantics} passthrough (kg/day)`,
    evidence,
  };
}

// -----------------------------------------------------------------------------
// Result assembly / metadata / utilities
// -----------------------------------------------------------------------------

function failure(
  validation: FormulationValidationResult,
  extra: FormulationErrorEntry[],
  metadata: NormalizationMetadata,
  stoppedEarly: boolean,
  stoppedAtCode?: FormulationErrorCode,
): FormulationNormalizationResult {
  const diagnostics = collectDiagnostics(validation.diagnostics, extra);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  return {
    ok: false,
    normalized: null,
    diagnostics,
    blocking,
    warnings,
    metadata,
    stoppedEarly,
    stoppedAtCode: stoppedAtCode ?? blocking[0]?.code,
  };
}

function buildMetadata(
  request: {
    readonly id?: unknown;
    readonly schemaVersion?: unknown;
    readonly settings?: unknown;
    readonly selectedFeeds?: unknown;
  },
  completeness: "complete" | "partial",
  conversionOperationCount = 0,
  coefficientCount = 0,
): NormalizationMetadata {
  const settings =
    request.settings !== null && typeof request.settings === "object"
      ? (request.settings as { quantityBasis?: unknown })
      : undefined;
  const declared = settings?.quantityBasis;
  const declaredBasis =
    declared === "kgAsFedPerDay" || declared === "kgDMPerDay"
      ? declared
      : undefined;
  return {
    normalizerVersion: FORMULATION_NORMALIZER_VERSION,
    requestId: typeof request.id === "string" ? request.id : "",
    requestSchemaVersion:
      typeof request.schemaVersion === "string" ? request.schemaVersion : "",
    declaredQuantityBasis: declaredBasis,
    quantityBasisDeclared: declared !== undefined,
    effectiveQuantityBasis:
      declaredBasis === "kgDMPerDay" ? "kgDMPerDay" : "kgAsFedPerDay",
    feedCount: Array.isArray(request.selectedFeeds)
      ? request.selectedFeeds.length
      : 0,
    coefficientCount,
    conversionOperationCount,
    completeness,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  for (const nested of Object.values(record)) {
    deepFreeze(nested);
  }
  return Object.freeze(value);
}
