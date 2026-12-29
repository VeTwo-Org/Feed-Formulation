//==========================================================================================//
//  Formulation Domain — Phase 05 Validation Checks                                         //
//  Structural, horse, feed, and settings checks for a canonical FormulationRequest.        //
//  Pure, read-only, deterministic. No conversion, no solver, no calculation.               //
//==========================================================================================//

import type { FormulationErrorCode, FormulationErrorEntry } from "../errors";
import { fatalError, warningError } from "../errors";
import { requiresDmForNormalization } from "../policy";
import type { FormulationRequest } from "../requestAssembly";
import type {
  HorseRequirementSnapshot,
  DfiObservation,
  Missing,
  Requirement,
  RequirementObservation,
} from "../types";
import type {
  ClassifiedFeedRecord,
  NutrientSourceDescriptor,
} from "../classification";
import { structuralError, collectDiagnostics } from "./diagnostics";
import {
  validateFeedNumericValue,
  validateFeedUnit,
  validateFeedBasis,
} from "./units";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const REQUIRED_SEMANTICS: ReadonlySet<Requirement<number>["semantics"]> =
  new Set(["minimum", "maximum", "range", "target"]);

function isMissingRequirement(value: unknown): value is Missing {
  return (
    isPlainObject(value) && (value as unknown as Missing).kind === "missing"
  );
}

function isPresentRequirement(value: unknown): value is Requirement<number> {
  return (
    isPlainObject(value) &&
    typeof (value as unknown as Requirement<number>).semantics === "string"
  );
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype ||
      Object.getPrototypeOf(value) === null)
  );
}

function descriptorFieldPath(
  index: number,
  nutrient: "cp" | "de" | "dm",
): string {
  const key = nutrient === "dm" ? "dryMatter" : nutrient;
  return `selectedFeeds[${index}].feed.${key}`;
}

// -----------------------------------------------------------------------------
// Request structure (shallow, cycle-safe over the known schema).
// -----------------------------------------------------------------------------

export function checkRequestStructure(
  request: unknown,
): ReadonlyArray<FormulationErrorEntry> {
  const entries: FormulationErrorEntry[] = [];

  if (!isPlainObject(request)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "Formulation request must be a plain object.",
        { fieldPath: "" },
      ),
    );
    return entries;
  }

  const req = request as Record<string, unknown>;

  const selectedFeeds = req.selectedFeeds;
  if (!Array.isArray(selectedFeeds)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "selectedFeeds must be an array.",
        { fieldPath: "selectedFeeds" },
      ),
    );
  }

  const horse = req.horse;
  if (!isPlainObject(horse)) {
    entries.push(
      structuralError("INVALID_REQUEST_STRUCTURE", "horse must be an object.", {
        fieldPath: "horse",
      }),
    );
  }

  const settings = req.settings;
  if (settings !== undefined && settings !== null && !isPlainObject(settings)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "settings must be an object when supplied.",
        { fieldPath: "settings" },
      ),
    );
  }

  const diagnostics = req.diagnostics;
  if (
    diagnostics !== undefined &&
    diagnostics !== null &&
    !Array.isArray(diagnostics)
  ) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "diagnostics must be an array when supplied.",
        { fieldPath: "diagnostics" },
      ),
    );
  }

  const completeness = req.completeness;
  if (
    completeness !== undefined &&
    completeness !== null &&
    completeness !== "complete" &&
    completeness !== "partial"
  ) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        'completeness must be "complete" or "partial" when supplied.',
        { fieldPath: "completeness" },
      ),
    );
  }

  return entries;
}

// -----------------------------------------------------------------------------
// Request identity (id / schemaVersion / correlationId).
// -----------------------------------------------------------------------------

export function checkRequestIdentity(
  request: FormulationRequest,
): ReadonlyArray<FormulationErrorEntry> {
  const entries: FormulationErrorEntry[] = [];
  const id = request.id;
  if (typeof id !== "string") {
    entries.push(
      fatalError("INVALID_REQUEST_ID", "Request id must be a string.", {
        fieldPath: "identity.id",
        source: { value: id },
      }),
    );
  } else if (id.trim() === "") {
    entries.push(
      fatalError("INVALID_REQUEST_ID", "Request id must not be blank.", {
        fieldPath: "identity.id",
        source: { value: id },
      }),
    );
  } else if (!/^[^\u0000-\u001f\u007f]*$/.test(id)) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_ID",
        "Request id must not contain control characters.",
        { fieldPath: "identity.id", source: { value: id } },
      ),
    );
  }

  if (request.schemaVersion !== "1.0") {
    entries.push(
      fatalError(
        "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
        `Unsupported request schema version "${String(request.schemaVersion)}"; expected "1.0".`,
        {
          fieldPath: "identity.schemaVersion",
          source: { value: request.schemaVersion },
        },
      ),
    );
  }

  const correlationId = request.correlationId;
  if (
    correlationId !== undefined &&
    correlationId !== null &&
    (typeof correlationId !== "string" || correlationId.trim() === "")
  ) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_ID",
        "correlationId must be a non-empty string when supplied.",
        {
          fieldPath: "identity.correlationId",
          source: { value: correlationId },
        },
      ),
    );
  }

  return entries;
}

// -----------------------------------------------------------------------------
// Horse reference & snapshot.
// -----------------------------------------------------------------------------

function requirementIsValid(
  req: Requirement<number>,
  nutrient: "cp" | "de",
  context: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath: string;
    readonly source?: FormulationErrorEntry["source"];
  },
): FormulationErrorEntry | undefined {
  if (
    typeof req.value !== "number" ||
    !Number.isFinite(req.value) ||
    req.value < 0
  ) {
    return fatalError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `${nutrient.toUpperCase()} requirement value must be a finite non-negative number, received ${JSON.stringify(req.value)}.`,
      {
        feedId: context.feedId,
        animalId: context.animalId,
        fieldPath: context.fieldPath,
        source: { field: context.fieldPath, value: req.value },
      },
    );
  }
  if (!REQUIRED_SEMANTICS.has(req.semantics)) {
    return fatalError(
      "AMBIGUOUS_REQUIREMENT_SEMANTICS",
      `${nutrient.toUpperCase()} requirement semantics "${String(req.semantics)}" is not a recognized semantics.`,
      {
        feedId: context.feedId,
        animalId: context.animalId,
        fieldPath: `${context.fieldPath}.semantics`,
        source: {
          field: `${context.fieldPath}.semantics`,
          value: req.semantics,
        },
      },
    );
  }
  if (typeof req.unit !== "string" || req.unit.trim() === "") {
    return fatalError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      `${nutrient.toUpperCase()} requirement unit is missing or empty.`,
      {
        feedId: context.feedId,
        animalId: context.animalId,
        fieldPath: `${context.fieldPath}.unit`,
        source: { field: `${context.fieldPath}.unit`, value: req.unit },
      },
    );
  }
  return undefined;
}

export function checkHorse(
  request: FormulationRequest,
): ReadonlyArray<FormulationErrorEntry> {
  const entries: FormulationErrorEntry[] = [];
  const horse = request.horse;

  if (!isPlainObject(horse)) {
    entries.push(
      fatalError(
        "MISSING_HORSE_SNAPSHOT",
        "Horse requirements result is missing.",
        { fieldPath: "horse" },
      ),
    );
    return entries;
  }

  const ref = horse.horse;
  const snapshot = horse.snapshot;

  // --- reference -----------------------------------------------------------
  if (!isPlainObject(ref)) {
    entries.push(
      fatalError(
        "INCONSISTENT_HORSE_REFERENCE",
        "Horse reference is missing or not an object.",
        { fieldPath: "horse.horse" },
      ),
    );
  } else {
    if (typeof ref.species !== "string" || ref.species !== "horse") {
      entries.push(
        fatalError(
          "INCONSISTENT_HORSE_REFERENCE",
          `Horse reference species must be "horse", received ${JSON.stringify(ref.species)}.`,
          {
            animalId: ref.statusId,
            fieldPath: "horse.horse.species",
            source: { field: "horse.horse.species", value: ref.species },
          },
        ),
      );
    }
    if (typeof ref.statusId !== "string" || ref.statusId.trim() === "") {
      entries.push(
        fatalError(
          "INCONSISTENT_HORSE_REFERENCE",
          "Horse reference statusId must be a non-empty string.",
          {
            animalId: ref.statusId,
            fieldPath: "horse.horse.statusId",
            source: { field: "horse.horse.statusId", value: ref.statusId },
          },
        ),
      );
    }
    if (
      typeof ref.weightKg !== "number" ||
      !Number.isFinite(ref.weightKg) ||
      ref.weightKg <= 0
    ) {
      entries.push(
        fatalError(
          "INVALID_REQUIREMENT_VALUE",
          `Horse reference weightKg must be a finite positive number, received ${JSON.stringify(ref.weightKg)}.`,
          {
            animalId: ref.statusId,
            fieldPath: "horse.horse.weightKg",
            source: { field: "horse.horse.weightKg", value: ref.weightKg },
          },
        ),
      );
    }
  }

  // --- snapshot ------------------------------------------------------------
  if (snapshot == null || !isPlainObject(snapshot)) {
    entries.push(
      fatalError(
        "MISSING_HORSE_SNAPSHOT",
        "Horse requirement snapshot is missing.",
        { fieldPath: "horse.snapshot" },
      ),
    );
    return entries;
  }

  const snap = snapshot as HorseRequirementSnapshot;
  const snapHorse = snap.horse;
  if (
    isPlainObject(ref) &&
    isPlainObject(snapHorse) &&
    (ref.statusId !== snapHorse.statusId ||
      ref.weightKg !== snapHorse.weightKg ||
      ref.species !== snapHorse.species)
  ) {
    entries.push(
      fatalError(
        "INCONSISTENT_HORSE_REFERENCE",
        "Horse snapshot reference does not match the adapter horse reference.",
        {
          animalId: ref.statusId,
          fieldPath: "horse.snapshot.horse",
          source: {
            field: "horse.snapshot.horse",
            value: { adapter: ref, snapshot: snapHorse },
          },
        },
      ),
    );
  }

  if (horse.state !== "complete") {
    entries.push(
      fatalError(
        "INCOMPLETE_HORSE_SNAPSHOT",
        `Horse adapter state is "${horse.state}"; all CP, DE, and DFI requirements must be resolved for formulation readiness.`,
        {
          animalId:
            isPlainObject(ref) && typeof ref.statusId === "string"
              ? ref.statusId
              : undefined,
          fieldPath: "horse.state",
          source: { field: "horse.state", value: horse.state },
        },
      ),
    );
  }

  for (const nutrient of ["cp", "de"] as const) {
    const req = snap[nutrient];
    const fieldPath = `horse.snapshot.${nutrient}`;
    const code =
      nutrient === "cp"
        ? "UNRESOLVED_CP_REQUIREMENT"
        : "UNRESOLVED_DE_REQUIREMENT";
    if (isMissingRequirement(req)) {
      entries.push(
        fatalError(
          code,
          `${nutrient.toUpperCase()} requirement is unresolved in the snapshot.`,
          { fieldPath, source: { field: fieldPath, value: req } },
        ),
      );
      continue;
    }
    if (isPresentRequirement(req)) {
      const invalid = requirementIsValid(req, nutrient, {
        fieldPath,
        source: { field: fieldPath, value: req },
      });
      if (invalid) entries.push(invalid);
    }
  }

  // --- DFI bounds ----------------------------------------------------------
  const dfiLower = snap.dfiLower;
  const dfiUpper = snap.dfiUpper;
  const lowerField = "horse.snapshot.dfiLower";
  const upperField = "horse.snapshot.dfiUpper";

  if (isMissingRequirement(dfiLower)) {
    entries.push(
      fatalError(
        "UNRESOLVED_DFI_LOWER",
        "DFI lower bound is unresolved in the snapshot.",
        {
          fieldPath: lowerField,
          source: { field: lowerField, value: dfiLower },
        },
      ),
    );
  } else if (isPresentRequirement(dfiLower)) {
    const invalid = requirementIsValid(dfiLower, "de", {
      fieldPath: lowerField,
      source: { field: lowerField, value: dfiLower },
    });
    if (invalid) entries.push(invalid);
    if (dfiLower.semantics !== "minimum") {
      entries.push(
        fatalError(
          "INCONSISTENT_REQUIREMENT_OBSERVATION",
          'DFI lower bound semantics must be "minimum".',
          { fieldPath: `${lowerField}.semantics` },
        ),
      );
    }
  }

  if (isMissingRequirement(dfiUpper)) {
    entries.push(
      fatalError(
        "UNRESOLVED_DFI_UPPER",
        "DFI upper bound is unresolved in the snapshot.",
        {
          fieldPath: upperField,
          source: { field: upperField, value: dfiUpper },
        },
      ),
    );
  } else if (isPresentRequirement(dfiUpper)) {
    const invalid = requirementIsValid(dfiUpper, "de", {
      fieldPath: upperField,
      source: { field: upperField, value: dfiUpper },
    });
    if (invalid) entries.push(invalid);
    if (dfiUpper.semantics !== "maximum") {
      entries.push(
        fatalError(
          "INCONSISTENT_REQUIREMENT_OBSERVATION",
          'DFI upper bound semantics must be "maximum".',
          { fieldPath: `${upperField}.semantics` },
        ),
      );
    }
  }

  if (isPresentRequirement(dfiLower) && isPresentRequirement(dfiUpper)) {
    if (dfiLower.value > dfiUpper.value) {
      entries.push(
        fatalError(
          "DFI_LOWER_GT_UPPER",
          `DFI lower bound ${dfiLower.value} exceeds upper bound ${dfiUpper.value}.`,
          {
            fieldPath: "horse.snapshot.dfi",
            source: {
              field: "horse.snapshot.dfi",
              value: { lower: dfiLower.value, upper: dfiUpper.value },
            },
          },
        ),
      );
    }
  }

  return entries;
}

// -----------------------------------------------------------------------------
// Observations vs snapshot consistency.
// -----------------------------------------------------------------------------

export function checkObservations(
  request: FormulationRequest,
): ReadonlyArray<FormulationErrorEntry> {
  const entries: FormulationErrorEntry[] = [];
  const horse = request.horse;
  if (!isPlainObject(horse) || !isPlainObject(horse.snapshot)) {
    return entries;
  }

  const ref = horse.horse;
  const snapshot = horse.snapshot;
  const observations = horse.observations;
  const stateComplete = horse.state === "complete";

  const snap = snapshot as HorseRequirementSnapshot;

  if (!isPlainObject(observations)) {
    return entries;
  }

  const refStatusId =
    isPlainObject(ref) && typeof ref.statusId === "string"
      ? ref.statusId
      : undefined;
  const refWeightKg =
    isPlainObject(ref) && typeof ref.weightKg === "number"
      ? ref.weightKg
      : undefined;

  // --- CP / DE -------------------------------------------------------------
  for (const nutrient of ["cp", "de"] as const) {
    const obs = (observations as Record<string, unknown>)[nutrient] as
      RequirementObservation | undefined;
    const snapReq = snap[nutrient];
    const fieldPath = `horse.observations.${nutrient}`;

    if (isPlainObject(obs)) {
      const obsValue = obs.value;
      const obsUnit = obs.unit;
      const obsSemantics = obs.semantics;
      const obsTimeBasis = obs.timeBasis;

      if (isMissingRequirement(snapReq)) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `${nutrient.toUpperCase()} observation exists but the snapshot requirement is missing.`,
            {
              fieldPath,
              source: { field: fieldPath, value: obs },
            },
          ),
        );
        continue;
      }
      if (isPresentRequirement(snapReq)) {
        if (obsValue !== snapReq.value) {
          entries.push(
            fatalError(
              "INCONSISTENT_REQUIREMENT_OBSERVATION",
              `${nutrient.toUpperCase()} observation value ${JSON.stringify(obsValue)} does not match snapshot value ${snapReq.value}.`,
              { fieldPath: `${fieldPath}.value` },
            ),
          );
        }
        if (obsUnit !== snapReq.unit) {
          entries.push(
            fatalError(
              "INCONSISTENT_REQUIREMENT_OBSERVATION",
              `${nutrient.toUpperCase()} observation unit "${String(obsUnit)}" does not match snapshot unit "${snapReq.unit}".`,
              { fieldPath: `${fieldPath}.unit` },
            ),
          );
        }
        if (obsSemantics !== snapReq.semantics) {
          entries.push(
            fatalError(
              "INCONSISTENT_REQUIREMENT_OBSERVATION",
              `${nutrient.toUpperCase()} observation semantics "${String(obsSemantics)}" does not match snapshot semantics "${snapReq.semantics}".`,
              { fieldPath: `${fieldPath}.semantics` },
            ),
          );
        }
        if (obsTimeBasis !== "dailyTotal") {
          entries.push(
            fatalError(
              "INCONSISTENT_REQUIREMENT_OBSERVATION",
              `${nutrient.toUpperCase()} observation timeBasis must be "dailyTotal", received ${JSON.stringify(obsTimeBasis)}.`,
              { fieldPath: `${fieldPath}.timeBasis` },
            ),
          );
        }
      }
    } else if (stateComplete && isPresentRequirement(snapReq)) {
      entries.push(
        warningError(
          "MISSING_REQUIREMENT_OBSERVATIONS",
          `${nutrient.toUpperCase()} requirement observation is missing although the horse state is complete.`,
          {
            fieldPath,
            source: { field: fieldPath },
          },
        ),
      );
    }
  }

  // --- DFI -----------------------------------------------------------------
  const obsDfi = (observations as Record<string, unknown>)["dfi"] as
    DfiObservation | undefined;
  const snapLower = snap.dfiLower;
  const snapUpper = snap.dfiUpper;

  if (isPlainObject(obsDfi)) {
    const obsLower = obsDfi.dailyFeedIntake.lowEnd;
    const obsUpper = obsDfi.dailyFeedIntake.highEnd;
    const obsStatusId = obsDfi.statusId;
    const obsWeightKg = obsDfi.weightKg;
    const obsBasis = obsDfi.basis;

    if (isMissingRequirement(snapLower) || isMissingRequirement(snapUpper)) {
      entries.push(
        fatalError(
          "INCONSISTENT_REQUIREMENT_OBSERVATION",
          "DFI observation exists but the snapshot DFI bounds are missing.",
          {
            fieldPath: "horse.observations.dfi",
            source: { field: "horse.observations.dfi", value: obsDfi },
          },
        ),
      );
    } else if (
      isPresentRequirement(snapLower) &&
      isPresentRequirement(snapUpper)
    ) {
      if (obsLower !== snapLower.value) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation lower bound ${JSON.stringify(obsLower)} does not match snapshot ${snapLower.value}.`,
            {
              fieldPath: "horse.observations.dfi.dailyFeedIntake.lowEnd",
            },
          ),
        );
      }
      if (obsUpper !== snapUpper.value) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation upper bound ${JSON.stringify(obsUpper)} does not match snapshot ${snapUpper.value}.`,
            {
              fieldPath: "horse.observations.dfi.dailyFeedIntake.highEnd",
            },
          ),
        );
      }
      if (refStatusId !== undefined && obsStatusId !== refStatusId) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation statusId "${String(obsStatusId)}" does not match horse reference "${refStatusId}".`,
            {
              fieldPath: "horse.observations.dfi.statusId",
            },
          ),
        );
      }
      if (refWeightKg !== undefined && obsWeightKg !== refWeightKg) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation weightKg ${JSON.stringify(obsWeightKg)} does not match horse reference ${refWeightKg}.`,
            {
              fieldPath: "horse.observations.dfi.weightKg",
            },
          ),
        );
      }
      if (obsBasis !== "asFed") {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation basis must be "asFed", received ${JSON.stringify(obsBasis)}.`,
            {
              fieldPath: "horse.observations.dfi.basis",
            },
          ),
        );
      }

      if (
        typeof obsLower === "number" &&
        typeof obsUpper === "number" &&
        Number.isFinite(obsLower) &&
        Number.isFinite(obsUpper)
      ) {
        if (obsLower < 0 || obsUpper < 0) {
          entries.push(
            fatalError(
              "NEGATIVE_QUANTITY_OR_ANALYSIS",
              `DFI observation bounds must be non-negative, received lower=${obsLower}, upper=${obsUpper}.`,
              { fieldPath: "horse.observations.dfi" },
            ),
          );
        }
        if (obsLower > obsUpper) {
          entries.push(
            fatalError(
              "DFI_LOWER_GT_UPPER",
              `DFI observation lower bound ${obsLower} exceeds upper bound ${obsUpper}.`,
              { fieldPath: "horse.observations.dfi" },
            ),
          );
        }
      }
    }
  } else if (
    stateComplete &&
    (isPresentRequirement(snapLower) || isPresentRequirement(snapUpper))
  ) {
    entries.push(
      warningError(
        "MISSING_REQUIREMENT_OBSERVATIONS",
        "DFI observation is missing although the horse state is complete.",
        {
          fieldPath: "horse.observations.dfi",
          source: { field: "horse.observations.dfi" },
        },
      ),
    );
  }

  return entries;
}

// -----------------------------------------------------------------------------
// Selected feeds.
// -----------------------------------------------------------------------------

export function checkFeedDescriptor(
  descriptor: NutrientSourceDescriptor | null | undefined,
  nutrient: "cp" | "de" | "dm",
  context: {
    readonly feed: ClassifiedFeedRecord;
    readonly itemId: string;
    readonly index: number;
    readonly diagnostics: FormulationErrorEntry[];
    /** Whether the effective basis consumes DM (DM basis only; false for as-fed). */
    readonly requiresDm: boolean;
  },
): void {
  const { feed, itemId, index, diagnostics } = context;
  const fieldPath = descriptorFieldPath(index, nutrient);
  const feedId = feed.identity.feedId;

  // As-fed targets do not consume feed DM. A missing/invalid/ambiguous DM
  // descriptor is then a warning only; a present DM descriptor is not validated
  // for a value that will not be used.
  const dmNotRequired = nutrient === "dm" && !context.requiresDm;
  if (dmNotRequired) {
    if (
      descriptor == null ||
      !isPlainObject(descriptor) ||
      descriptor.status !== "present"
    ) {
      diagnostics.push(
        warningError(
          "MISSING_FEED_DM_ANALYSIS",
          "Dry matter analysis is missing or not required for the as-fed basis.",
          {
            feedId,
            fieldPath,
            source: {
              field: fieldPath,
              value: descriptor == null ? null : descriptor.status,
              dataset: isPlainObject(descriptor)
                ? descriptor.source
                : undefined,
            },
          },
        ),
      );
    }
    return;
  }

  if (descriptor == null || !isPlainObject(descriptor)) {
    diagnostics.push(
      fatalError(
        "INVALID_FEED_NUTRIENT_ANALYSIS",
        `${nutrient.toUpperCase()} analysis descriptor is missing.`,
        {
          feedId,
          fieldPath,
          source: { field: fieldPath, value: null },
        },
      ),
    );
    return;
  }

  const status = descriptor.status;
  const diagnostic = descriptor.diagnostic;
  const defaultMessage = `${nutrient.toUpperCase()} analysis is ${status}.`;

  if (status === "missing") {
    diagnostics.push(
      fatalError(
        `MISSING_FEED_${nutrient.toUpperCase()}_ANALYSIS` as FormulationErrorCode,
        diagnostic?.message ?? defaultMessage,
        {
          feedId,
          fieldPath,
          source: {
            field: fieldPath,
            value: diagnostic?.code ?? null,
            dataset: descriptor.source,
          },
        },
      ),
    );
    return;
  }

  if (status === "invalid") {
    const code =
      nutrient === "dm"
        ? "INVALID_FEED_DM_VALUE"
        : "INVALID_FEED_NUTRIENT_ANALYSIS";
    diagnostics.push(
      fatalError(code, diagnostic?.message ?? defaultMessage, {
        feedId,
        fieldPath,
        source: {
          field: fieldPath,
          value: descriptor.value ?? null,
          dataset: descriptor.source,
        },
      }),
    );
    return;
  }

  if (status === "ambiguous") {
    diagnostics.push(
      fatalError(
        "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
        diagnostic?.message ?? defaultMessage,
        {
          feedId,
          fieldPath,
          source: { field: fieldPath, value: descriptor.value ?? null },
        },
      ),
    );
    return;
  }

  if (status !== "present") {
    return;
  }

  const numeric = validateFeedNumericValue(descriptor, nutrient, {
    feedId,
    fieldPath,
  });
  if (numeric) diagnostics.push(numeric);

  const unit = validateFeedUnit(descriptor, nutrient, {
    feedId,
    fieldPath,
  });
  if (unit) diagnostics.push(unit);

  const basis = validateFeedBasis(descriptor, nutrient, {
    feedId,
    fieldPath,
  });
  if (basis) diagnostics.push(basis);

  if (
    typeof descriptor.source !== "string" ||
    descriptor.source.trim() === ""
  ) {
    diagnostics.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        `${nutrient.toUpperCase()} analysis source provenance is missing.`,
        { feedId, fieldPath },
      ),
    );
  }
  if (
    typeof descriptor.fieldPath !== "string" ||
    descriptor.fieldPath.trim() === ""
  ) {
    diagnostics.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        `${nutrient.toUpperCase()} analysis fieldPath is missing.`,
        { feedId, fieldPath },
      ),
    );
  }
}

export function checkSelectedFeeds(
  request: FormulationRequest,
): ReadonlyArray<FormulationErrorEntry> {
  const entries: FormulationErrorEntry[] = [];
  const feeds = request.selectedFeeds;
  const requiresDm = requiresDmForNormalization(request.settings);

  if (!Array.isArray(feeds)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "selectedFeeds must be an array.",
        { fieldPath: "selectedFeeds" },
      ),
    );
    return entries;
  }

  if (feeds.length === 0) {
    entries.push(
      fatalError("EMPTY_FEED_LIST", "No selected feeds were supplied.", {
        fieldPath: "selectedFeeds",
      }),
    );
  }

  const itemIds = new Set<string>();
  const byScopedIdentity = new Map<
    string,
    Array<{ index: number; feed: ClassifiedFeedRecord }>
  >();
  const byFeedId = new Map<
    string,
    Array<{ index: number; feed: ClassifiedFeedRecord }>
  >();

  feeds.forEach((selection, index) => {
    const sel = selection as unknown;
    if (sel == null || typeof sel !== "object") {
      entries.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected feed at index ${index} is not an object.`,
          { fieldPath: `selectedFeeds[${index}]` },
        ),
      );
      return;
    }
    const itemId = (sel as { itemId?: unknown }).itemId;
    if (typeof itemId !== "string" || itemId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected feed at index ${index} has no string itemId.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
            source: { value: itemId },
          },
        ),
      );
      return;
    }
    if (itemIds.has(itemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected item id "${itemId}" at indices ${itemIds.size} and ${index}.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
            source: { value: itemId },
          },
        ),
      );
    } else {
      itemIds.add(itemId);
    }

    const feed = (sel as { feed?: unknown }).feed;
    if (feed == null || typeof feed !== "object") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has no source record.`,
          { fieldPath: `selectedFeeds[${index}].feed` },
        ),
      );
      return;
    }
    const classified = feed as ClassifiedFeedRecord;
    const identity = classified.identity;
    if (!isPlainObject(identity)) {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has no source feed identity.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity`,
            source: { value: identity },
          },
        ),
      );
      return;
    }

    const feedId = identity.feedId;
    if (typeof feedId !== "string" || feedId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has no feed id.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.feedId`,
            source: { value: feedId },
          },
        ),
      );
    }
    if (
      typeof identity.sourceDataset !== "string" ||
      identity.sourceDataset.trim() === ""
    ) {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed "${feedId}" has no source dataset.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.sourceDataset`,
            feedId,
            source: {
              field: "feed.identity.sourceDataset",
              value: identity.sourceDataset,
            },
          },
        ),
      );
    }
    if (
      typeof identity.speciesScope !== "string" ||
      identity.speciesScope.trim() === ""
    ) {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed "${feedId}" has no species scope.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.speciesScope`,
            feedId,
          },
        ),
      );
    }
    if (
      typeof identity.sourceRef !== "string" ||
      identity.sourceRef.trim() === ""
    ) {
      entries.push(
        fatalError(
          "MISSING_FEED_SOURCE_REFERENCE",
          `Selected feed "${feedId}" has no source reference.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.sourceRef`,
            feedId,
            source: {
              dataset: identity.sourceDataset,
              field: "feed.identity.sourceRef",
              file: identity.sourceRef,
            },
          },
        ),
      );
    }

    if (classified.inputUnmutated !== true) {
      entries.push(
        fatalError(
          "FEED_INPUT_MUTATED",
          `Selected feed "${feedId}" input was mutated during classification; input integrity is required.`,
          {
            feedId,
            fieldPath: `selectedFeeds[${index}].feed.inputUnmutated`,
            source: {
              field: "feed.inputUnmutated",
              value: classified.inputUnmutated,
            },
          },
        ),
      );
    }

    const classification = classified.classification;
    if (
      !isPlainObject(classification) ||
      typeof classification.status !== "string"
    ) {
      entries.push(
        fatalError(
          "UNRESOLVED_FEED_CLASSIFICATION",
          `Feed "${feedId}" has no classification result.`,
          {
            feedId,
            fieldPath: `selectedFeeds[${index}].feed.classification`,
            source: { field: "feed.classification", value: null },
          },
        ),
      );
    } else if (classification.status !== "known") {
      entries.push(
        fatalError(
          "UNRESOLVED_FEED_CLASSIFICATION",
          `Feed "${feedId}" has unresolved classification status "${classification.status}".`,
          {
            feedId,
            fieldPath: `selectedFeeds[${index}].feed.classification`,
            source: {
              field: "feed.classification.status",
              value: classification.status,
            },
          },
        ),
      );
    }

    checkFeedDescriptor(classified.cp, "cp", {
      feed: classified,
      itemId,
      index,
      diagnostics: entries,
      requiresDm,
    });
    checkFeedDescriptor(classified.de, "de", {
      feed: classified,
      itemId,
      index,
      diagnostics: entries,
      requiresDm,
    });
    checkFeedDescriptor(classified.dryMatter, "dm", {
      feed: classified,
      itemId,
      index,
      diagnostics: entries,
      requiresDm,
    });

    if (
      typeof feedId === "string" &&
      typeof identity.sourceDataset === "string" &&
      typeof identity.speciesScope === "string"
    ) {
      const scoped = `${identity.sourceDataset}\u0000${identity.speciesScope}\u0000${feedId}`;
      const scopedEntries = byScopedIdentity.get(scoped);
      if (scopedEntries) scopedEntries.push({ index, feed: classified });
      else byScopedIdentity.set(scoped, [{ index, feed: classified }]);

      const feedIdEntries = byFeedId.get(feedId);
      if (feedIdEntries) feedIdEntries.push({ index, feed: classified });
      else byFeedId.set(feedId, [{ index, feed: classified }]);
    }
  });

  // Cross-feed identity checks (deterministic insertion order).
  for (const [scoped, scopedEntries] of byScopedIdentity) {
    if (scopedEntries.length < 2) continue;
    const first = scopedEntries[0]!.feed;
    const identical = scopedEntries.every(
      (entry) =>
        entry.feed === first ||
        JSON.stringify(entry.feed) === JSON.stringify(first),
    );
    const itemIdsText = scopedEntries
      .map((entry) => `selectedFeeds[${entry.index}]`)
      .join(", ");
    if (identical) {
      entries.push(
        warningError(
          "DUPLICATE_SOURCE_FEED_IDENTITY",
          `Source feed ${describeScopedIdentity(first)} is selected more than once (${itemIdsText}); each selection has a distinct itemId and is preserved explicitly.`,
          {
            feedId: first.identity.feedId,
            fieldPath: `selectedFeeds[${scopedEntries[0]!.index}].feed.identity`,
            source: {
              dataset: first.identity.sourceDataset,
              field: first.identity.sourceRef,
              value: scopedEntries.map((entry) => entry.index),
            },
          },
        ),
      );
    } else {
      entries.push(
        fatalError(
          "CONFLICTING_SOURCE_FEED_IDENTITY",
          `Source feed ${describeScopedIdentity(first)} is claimed by multiple distinct records (${itemIdsText}).`,
          {
            feedId: first.identity.feedId,
            fieldPath: `selectedFeeds[${scopedEntries[0]!.index}].feed.identity`,
            source: {
              dataset: first.identity.sourceDataset,
              field: first.identity.sourceRef,
              value: scopedEntries.map((entry) => entry.index),
            },
          },
        ),
      );
    }
  }

  for (const [feedId, feedIdEntries] of byFeedId) {
    const scoped = new Set(
      feedIdEntries.map(
        (entry) =>
          `${entry.feed.identity.sourceDataset}\u0000${entry.feed.identity.speciesScope}\u0000${entry.feed.identity.feedId}`,
      ),
    );
    if (scoped.size < 2) continue;
    entries.push(
      warningError(
        "FEED_ID_SHARED_ACROSS_NAMESPACES",
        `Feed id "${feedId}" appears in multiple source namespaces; they remain distinct scoped identities.`,
        {
          feedId,
          fieldPath: `selectedFeeds[${feedIdEntries[0]!.index}].feed.identity`,
          source: {
            dataset: feedIdEntries[0]!.feed.identity.sourceDataset,
            field: feedIdEntries[0]!.feed.identity.sourceRef,
            value: [...scoped],
          },
        },
      ),
    );
  }

  return entries;
}

function describeScopedIdentity(feed: ClassifiedFeedRecord): string {
  return `${feed.identity.sourceDataset}/${feed.identity.speciesScope}/${feed.identity.feedId}`;
}

// -----------------------------------------------------------------------------
// Formulation settings (metadata only; objective policy is not interpreted).
// -----------------------------------------------------------------------------

export function checkSettings(
  request: FormulationRequest,
): ReadonlyArray<FormulationErrorEntry> {
  const entries: FormulationErrorEntry[] = [];
  const settings = request.settings;
  if (settings == null || !isPlainObject(settings)) {
    if (settings !== undefined && settings !== null) {
      entries.push(
        fatalError(
          "UNSUPPORTED_FORMULATION_SETTING",
          "Formulation settings must be an object.",
          { fieldPath: "settings" },
        ),
      );
    }
    return entries;
  }

  const quantityBasis = (settings as { quantityBasis?: unknown }).quantityBasis;
  if (
    quantityBasis !== undefined &&
    quantityBasis !== "kgDMPerDay" &&
    quantityBasis !== "kgAsFedPerDay"
  ) {
    entries.push(
      fatalError(
        "UNSUPPORTED_FORMULATION_SETTING",
        `Unsupported quantityBasis "${String(quantityBasis)}".`,
        {
          fieldPath: "settings.quantityBasis",
          source: { value: quantityBasis },
        },
      ),
    );
  }

  const objectivePolicy = (
    settings as {
      objectivePolicy?: unknown;
    }
  ).objectivePolicy;
  if (
    objectivePolicy !== undefined &&
    objectivePolicy !== "feasibility" &&
    objectivePolicy !== "cost"
  ) {
    entries.push(
      fatalError(
        "UNSUPPORTED_FORMULATION_SETTING",
        `Unsupported objectivePolicy "${String(objectivePolicy)}".`,
        {
          fieldPath: "settings.objectivePolicy",
          source: { value: objectivePolicy },
        },
      ),
    );
  }

  // Unknown settings keys are ignored (explicit-only contract).
  return entries;
}

// -----------------------------------------------------------------------------
// Computed completeness: mirrors the Phase 04 assembler's unresolved-upstream
// rule so Phase 05 can detect a stale/inconsistent declared flag.
// -----------------------------------------------------------------------------

export function computeCompleteness(
  request: FormulationRequest,
): "complete" | "partial" {
  const horse = request.horse;
  if (!isPlainObject(horse) || horse.state !== "complete") {
    return "partial";
  }
  const snapshot = horse.snapshot;
  if (!isPlainObject(snapshot)) return "partial";
  const snap = snapshot as HorseRequirementSnapshot;
  if (
    isMissingRequirement(snap.cp) ||
    isMissingRequirement(snap.de) ||
    isMissingRequirement(snap.dfiLower) ||
    isMissingRequirement(snap.dfiUpper)
  ) {
    return "partial";
  }
  for (const selection of request.selectedFeeds) {
    const feed = selection.feed;
    if (!isPlainObject(feed) || feed.classification.status !== "known") {
      return "partial";
    }
    if (
      !isPlainObject(feed.cp) ||
      feed.cp.status !== "present" ||
      !isPlainObject(feed.de) ||
      feed.de.status !== "present"
    ) {
      return "partial";
    }
    // As-fed targets do not consume feed DM; DM-basis targets do.
    if (requiresDmForNormalization(request.settings)) {
      if (
        !isPlainObject(feed.dryMatter) ||
        feed.dryMatter.status !== "present"
      ) {
        return "partial";
      }
    }
  }
  return "complete";
}
