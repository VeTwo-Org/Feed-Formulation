//==========================================================================================//
//  Formulation Domain — Request Assembly (Phase 04)                                       //
//  Deterministic assembly of a canonical FormulationRequest from Phase 02 classified    //
//  feeds and the Phase 03 horse requirements adapter result. No validation beyond the   //
//  minimal structural checks needed for an unambiguous request; no normalization,       //
//  calculation, LP, or solver logic.                                                     //
//==========================================================================================//

import { defaultUnitRegistry, parseUnit, unitsCompatible } from "@vetwo/units";
import { SUPPORTED_BASES } from "./guards";
import { requiresDmForNormalization } from "./policy";
import {
  fatalError,
  warningError,
  type FormulationErrorEntry,
  type FormulationErrorCode,
} from "./errors";
import { FEED_UNITS, type ClassifiedFeedRecord } from "./classification";
import type {
  FormulationSettings,
  HorseRequirementSnapshot,
  HorseRequirementsAdapterResult,
  Missing,
  Requirement,
} from "./types";

// -----------------------------------------------------------------------------
// Request identity and schema
// -----------------------------------------------------------------------------

/** Schema version of the canonical Phase 04 request contract. */
export const FORMULATION_REQUEST_SCHEMA_VERSION = "1.0" as const;

/** Caller-supplied request identity. The assembler never generates identifiers. */
export interface FormulationRequestIdentity {
  /** Stable, caller-supplied request id (non-empty, no control characters). */
  readonly id: string;
  /** Contract schema version; currently "1.0". */
  readonly schemaVersion: string;
  /** Optional caller correlation/reference metadata. */
  readonly correlationId?: string;
}

/** A selected feed: an explicit selected-item id plus the authoritative source record. */
export interface FormulationSelectedFeed {
  /** Stable, caller-supplied id for this selection within the request (unique). */
  readonly itemId: string;
  /** Classified Phase 02 source record, preserved verbatim in content. */
  readonly feed: ClassifiedFeedRecord;
}

/** Readiness state of an assembled request (not a formulation feasibility result). */
export type FormulationRequestCompleteness = "complete" | "partial";

/** Canonical assembled formulation request. */
export interface FormulationRequest {
  /** Caller-supplied stable request id. */
  readonly id: string;
  /** Contract schema version. */
  readonly schemaVersion: typeof FORMULATION_REQUEST_SCHEMA_VERSION;
  /** Optional caller correlation/reference metadata. */
  readonly correlationId?: string;
  /** Canonical Phase 03 adapter result (state, horse reference, snapshot, observations, diagnostics). */
  readonly horse: HorseRequirementsAdapterResult;
  /** Selected feeds in caller order, each with an explicit selected-item id. */
  readonly selectedFeeds: ReadonlyArray<FormulationSelectedFeed>;
  /** Explicit caller settings; omitted when not supplied. Never defaulted. */
  readonly settings?: Readonly<FormulationSettings>;
  /** Assembly readiness: complete means complete horse snapshot and known classifications. */
  readonly completeness: FormulationRequestCompleteness;
  /** Assembler-generated diagnostics (warnings and unresolved-upstream notes). */
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
}

/** Input to the Phase 04 assembler. */
export interface FormulationRequestAssemblyInput {
  /** Caller-supplied request identity. */
  readonly identity: FormulationRequestIdentity;
  /** Phase 03 horse requirements adapter result. */
  readonly horse: HorseRequirementsAdapterResult;
  /** Phase 02 classified feed selections, in preserved order. */
  readonly selectedFeeds: ReadonlyArray<FormulationSelectedFeed>;
  /** Explicit caller settings. Omitted means omitted in the request (no defaults). */
  readonly settings?: FormulationSettings;
}

/** Result of request assembly. */
export type FormulationRequestAssemblyResult =
  | {
      readonly ok: true;
      readonly request: FormulationRequest;
    }
  | {
      readonly ok: false;
      readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    };

// -----------------------------------------------------------------------------
// Scoped feed identity
// -----------------------------------------------------------------------------

/**
 * Stable scoped source identity: source dataset + species scope + feed id.
 *
 * The original feed id is never changed or slugified. Different source
 * namespaces with the same feed id remain distinct identities.
 */
export function getScopedFeedIdentity(feed: ClassifiedFeedRecord): string {
  const { feedId, speciesScope, sourceDataset } = feed.identity;
  return `${sourceDataset}\u0000${speciesScope}\u0000${feedId}`;
}

function describeScopedFeedIdentity(feed: ClassifiedFeedRecord): string {
  return `${feed.identity.sourceDataset}/${feed.identity.speciesScope}/${feed.identity.feedId}`;
}

// -----------------------------------------------------------------------------
// Structural cloning and freezing (plain data only)
// -----------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Clone plain objects and arrays without JSON serialization. Non-plain values
 * (class instances, functions, maps) are referenced unchanged; the Phase 02/03
 * contracts used here are plain data only.
 */
function cloneImmutable<T>(value: T, seen = new WeakMap<object, unknown>()): T {
  if (typeof value !== "object" || value === null) return value;
  const seenValue = seen.get(value);
  if (seenValue !== undefined) return seenValue as T;

  if (Array.isArray(value)) {
    const copy: unknown[] = [];
    seen.set(value, copy);
    for (const item of value) copy.push(cloneImmutable(item, seen));
    return copy as T;
  }

  if (!isPlainObject(value)) return value;

  const copy: Record<string, unknown> = {};
  seen.set(value, copy);
  for (const [key, item] of Object.entries(value)) {
    copy[key] = cloneImmutable(item, seen);
  }
  return copy as T;
}

function deepFreeze<T>(value: T, seen = new WeakSet<object>()): T {
  if (typeof value !== "object" || value === null) return value;
  if (seen.has(value)) return value;
  seen.add(value);

  if (Array.isArray(value)) {
    for (const item of value) deepFreeze(item, seen);
  } else if (isPlainObject(value)) {
    for (const item of Object.values(value)) deepFreeze(item, seen);
  }

  return Object.freeze(value);
}

function stableStringify(value: unknown): string {
  if (value === undefined) return "undefined";
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(",")}
  }`;
}

function feedFingerprint(feed: ClassifiedFeedRecord): string {
  return stableStringify(feed);
}

// -----------------------------------------------------------------------------
// Diagnostic helpers
// -----------------------------------------------------------------------------

function feedDiagnostic(
  code: FormulationErrorCode,
  message: string,
  options: {
    readonly feed: ClassifiedFeedRecord;
    readonly itemId: string;
    readonly index: number;
    readonly fieldPath: string;
    readonly severity?: "fatal" | "error" | "warning";
    readonly value?: unknown;
  },
): FormulationErrorEntry {
  const {
    feed,
    itemId,
    index,
    fieldPath,
    severity = "warning",
    value,
  } = options;
  const source = {
    dataset: feed.identity.sourceDataset,
    file: feed.identity.sourceRef,
    field: `selectedFeeds[${index}].feed`,
    value,
  };
  const entry = {
    feedId: feed.identity.feedId,
    animalId: undefined,
    fieldPath,
    message: `${message} (selected item: ${itemId})`,
    source,
  };
  return severity === "fatal"
    ? fatalError(code, entry.message, {
        feedId: entry.feedId,
        fieldPath: entry.fieldPath,
        source: entry.source,
      })
    : warningError(code, entry.message, {
        feedId: entry.feedId,
        fieldPath: entry.fieldPath,
        source: entry.source,
      });
}

function isMissingRequirement(
  requirement: Requirement<number> | Missing,
): requirement is Missing {
  return (requirement as Missing).kind === "missing";
}

function isCompatibleFeedUnit(
  unit: string,
  nutrient: "cp" | "de" | "dm",
): boolean {
  try {
    const parsed = parseUnit(unit, defaultUnitRegistry);
    const expected = parseUnit(FEED_UNITS[nutrient], defaultUnitRegistry);
    return unitsCompatible(parsed, expected);
  } catch {
    return false;
  }
}

function checkFeedDescriptor(
  descriptor: ClassifiedFeedRecord["cp"],
  nutrient: "cp" | "de" | "dm",
  context: {
    readonly feed: ClassifiedFeedRecord;
    readonly itemId: string;
    readonly index: number;
    readonly diagnostics: FormulationErrorEntry[];
    readonly markUnresolved: () => void;
    /** Whether the effective basis consumes DM (DM basis only; false for as-fed). */
    readonly requiresDm: boolean;
  },
): void {
  const fieldPath =
    nutrient === "dm"
      ? `selectedFeeds[${context.index}].feed.dryMatter`
      : `selectedFeeds[${context.index}].feed.${nutrient}`;
  const codeByName = {
    cp: "MISSING_FEED_CP_ANALYSIS",
    de: "MISSING_FEED_DE_ANALYSIS",
    dm: "MISSING_FEED_DM_ANALYSIS",
  } as const;

  // As-fed targets consume CP/DE coefficients and DFI bounds but not feed DM.
  // A missing/invalid/ambiguous DM descriptor is therefore a warning and does not
  // reduce request completeness; a present DM descriptor is not validated for a
  // value that will not be used.
  const dmNotRequired = nutrient === "dm" && !context.requiresDm;
  if (dmNotRequired) {
    if (descriptor.status === "present") return;
    context.diagnostics.push(
      feedDiagnostic(
        codeByName[nutrient],
        descriptor.diagnostic?.message ??
          `${nutrient.toUpperCase()} analysis is ${descriptor.status}; not required for the as-fed basis.`,
        { ...context, fieldPath },
      ),
    );
    return;
  }

  if (descriptor.status === "missing") {
    context.diagnostics.push(
      feedDiagnostic(
        codeByName[nutrient],
        descriptor.diagnostic?.message ??
          `${nutrient.toUpperCase()} analysis is missing.`,
        { ...context, fieldPath },
      ),
    );
    context.markUnresolved();
    return;
  }

  if (descriptor.status === "invalid") {
    context.diagnostics.push(
      feedDiagnostic(
        "INVALID_FEED_NUTRIENT_ANALYSIS",
        descriptor.diagnostic?.message ??
          `${nutrient.toUpperCase()} analysis is invalid.`,
        { ...context, fieldPath },
      ),
    );
    context.markUnresolved();
    return;
  }

  if (descriptor.status === "ambiguous") {
    context.diagnostics.push(
      feedDiagnostic(
        "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
        descriptor.diagnostic?.message ??
          `${nutrient.toUpperCase()} analysis is ambiguous.`,
        { ...context, fieldPath },
      ),
    );
    context.markUnresolved();
    return;
  }

  if (descriptor.status !== "present") {
    return;
  }

  if (
    typeof descriptor.unit !== "string" ||
    descriptor.unit.trim() === "" ||
    !isCompatibleFeedUnit(descriptor.unit, nutrient)
  ) {
    context.diagnostics.push(
      feedDiagnostic(
        "UNKNOWN_FEED_NUTRIENT_UNIT",
        `Unsupported or missing nutrient unit "${String(descriptor.unit)}" for ${nutrient.toUpperCase()}.`,
        { ...context, fieldPath, value: descriptor.unit },
      ),
    );
    context.markUnresolved();
    return;
  }

  if (
    descriptor.basis === undefined ||
    !SUPPORTED_BASES.has(descriptor.basis)
  ) {
    context.diagnostics.push(
      feedDiagnostic(
        "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
        `Missing or unsupported measurement basis for ${nutrient.toUpperCase()}.`,
        { ...context, fieldPath, value: descriptor.basis },
      ),
    );
    context.markUnresolved();
    return;
  }
}

// -----------------------------------------------------------------------------
// Public assembler
// -----------------------------------------------------------------------------

/**
 * Assemble a canonical FormulationRequest from Phase 02 classified feeds and a
 * Phase 03 horse requirements adapter result.
 *
 * The assembler is pure and deterministic:
 * - it never generates ids, reads time/files/network, or calls upstream domains;
 * - it preserves input order and every source value/unit/base/semantics/provenance;
 * - it performs only minimal structural checks (identity/schema/feed selection
 *   shape, duplicate/identity conflicts, empty selections) and copies data into
 *   an immutable snapshot;
 * - it does not validate formulation feasibility, normalize units, recalculate
 *   requirements/DFI, classify feeds, or select substitutes.
 *
 * Missing/invalid upstream data is preserved and reported, never zeroed or
 * discarded. A structural problem returns `ok: false` with all collected
 * diagnostics; an assembled request may be `completeness: "partial"` when
 * upstream information is unresolved, and consumers must treat it as not ready.
 */
export function assembleFormulationRequest(
  input: FormulationRequestAssemblyInput,
): FormulationRequestAssemblyResult {
  const diagnostics: FormulationErrorEntry[] = [];
  let unresolvedUpstream = false;

  const markUnresolved = (): void => {
    unresolvedUpstream = true;
  };

  // The effective basis determines whether feed DM is consumed. As-fed targets
  // do not consume DM, so missing DM must not make the assembled request partial.
  const requiresDm = requiresDmForNormalization(input.settings);

  // -------------------------------------------------------------------------
  // Request identity
  // -------------------------------------------------------------------------

  const rawIdentity = input.identity as unknown;
  if (rawIdentity === null || typeof rawIdentity !== "object") {
    diagnostics.push(
      fatalError("MISSING_REQUEST_ID", "Request identity is missing.", {
        fieldPath: "identity",
      }),
    );
  } else {
    const identity = rawIdentity as FormulationRequestIdentity;
    if (identity.id === undefined || identity.id === null) {
      diagnostics.push(
        fatalError("MISSING_REQUEST_ID", "Request id is missing.", {
          fieldPath: "identity.id",
        }),
      );
    } else if (typeof identity.id !== "string") {
      diagnostics.push(
        fatalError("INVALID_REQUEST_ID", "Request id must be a string.", {
          fieldPath: "identity.id",
          source: { value: identity.id },
        }),
      );
    } else if (identity.id.trim() === "") {
      diagnostics.push(
        fatalError("INVALID_REQUEST_ID", "Request id must not be blank.", {
          fieldPath: "identity.id",
          source: { value: identity.id },
        }),
      );
    } else if (!/^[^\u0000-\u001f\u007f]*$/.test(identity.id)) {
      diagnostics.push(
        fatalError(
          "INVALID_REQUEST_ID",
          "Request id must not contain control characters.",
          { fieldPath: "identity.id", source: { value: identity.id } },
        ),
      );
    } else {
    }

    if (identity.schemaVersion !== FORMULATION_REQUEST_SCHEMA_VERSION) {
      diagnostics.push(
        fatalError(
          "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
          `Unsupported request schema version "${String(identity.schemaVersion)}"; expected "${FORMULATION_REQUEST_SCHEMA_VERSION}".`,
          {
            fieldPath: "identity.schemaVersion",
            source: { value: identity.schemaVersion },
          },
        ),
      );
    }

    if (
      identity.correlationId !== undefined &&
      identity.correlationId !== null &&
      (typeof identity.correlationId !== "string" ||
        identity.correlationId.trim() === "")
    ) {
      diagnostics.push(
        fatalError(
          "INVALID_REQUEST_ID",
          "correlationId must be a non-empty string when supplied.",
          {
            fieldPath: "identity.correlationId",
            source: { value: identity.correlationId },
          },
        ),
      );
    }
  }

  // -------------------------------------------------------------------------
  // Horse snapshot (Phase 03 adapter result)
  // -------------------------------------------------------------------------

  const horse = input.horse as unknown;
  let horseSnapshot: HorseRequirementSnapshot | undefined;

  if (horse === null || typeof horse !== "object") {
    diagnostics.push(
      fatalError(
        "MISSING_HORSE_SNAPSHOT",
        "Horse requirements result is missing.",
        {
          fieldPath: "horse",
        },
      ),
    );
  } else {
    const horseResult = horse as HorseRequirementsAdapterResult;
    horseSnapshot = horseResult.snapshot;

    if (horseSnapshot == null) {
      diagnostics.push(
        fatalError(
          "MISSING_HORSE_SNAPSHOT",
          `Horse requirements result state "${horseResult.state}" has no snapshot.`,
          {
            fieldPath: "horse.snapshot",
            animalId: horseResult.horse?.statusId,
            source: { field: "state", value: horseResult.state },
          },
        ),
      );
    } else {
      const snapshotHorse = horseSnapshot.horse;
      if (
        snapshotHorse?.species !== "horse" ||
        horseResult.horse?.species !== "horse"
      ) {
        diagnostics.push(
          fatalError(
            "UNSUPPORTED_SPECIES",
            "Only horse formulations are supported.",
            {
              fieldPath: "horse.snapshot.horse.species",
              animalId: snapshotHorse?.statusId,
            },
          ),
        );
      } else {
        if (horseResult.state !== "complete") {
          diagnostics.push(
            warningError(
              "INCOMPLETE_HORSE_SNAPSHOT",
              `Horse requirements adapter state is "${horseResult.state}"; the snapshot is incomplete and must not be treated as ready for formulation. Missing: ${describeMissingHorse(horseSnapshot)}.`,
              {
                fieldPath: "horse.state",
                animalId: snapshotHorse.statusId,
                source: { field: "state", value: horseResult.state },
              },
            ),
          );
          markUnresolved();
        }

        if (isMissingRequirement(horseSnapshot.cp)) {
          diagnostics.push(
            warningError(
              "UNRESOLVED_CP_REQUIREMENT",
              "CP requirement is unresolved or missing in the Phase 03 snapshot.",
              {
                fieldPath: "horse.snapshot.cp",
                animalId: snapshotHorse.statusId,
              },
            ),
          );
          markUnresolved();
        }
        if (isMissingRequirement(horseSnapshot.de)) {
          diagnostics.push(
            warningError(
              "UNRESOLVED_DE_REQUIREMENT",
              "DE requirement is unresolved or missing in the Phase 03 snapshot.",
              {
                fieldPath: "horse.snapshot.de",
                animalId: snapshotHorse.statusId,
              },
            ),
          );
          markUnresolved();
        }
        if (isMissingRequirement(horseSnapshot.dfiLower)) {
          diagnostics.push(
            warningError(
              "UNRESOLVED_DFI_LOWER",
              "DFI lower bound is unresolved or missing in the Phase 03 snapshot.",
              {
                fieldPath: "horse.snapshot.dfiLower",
                animalId: snapshotHorse.statusId,
              },
            ),
          );
          markUnresolved();
        }
        if (isMissingRequirement(horseSnapshot.dfiUpper)) {
          diagnostics.push(
            warningError(
              "UNRESOLVED_DFI_UPPER",
              "DFI upper bound is unresolved or missing in the Phase 03 snapshot.",
              {
                fieldPath: "horse.snapshot.dfiUpper",
                animalId: snapshotHorse.statusId,
              },
            ),
          );
          markUnresolved();
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Selected feeds (Phase 02 classified records)
  // -------------------------------------------------------------------------

  const selections = Array.isArray(input.selectedFeeds)
    ? input.selectedFeeds
    : [];
  const items = selections as ReadonlyArray<FormulationSelectedFeed>;

  if (items.length === 0) {
    diagnostics.push(
      fatalError("EMPTY_FEED_LIST", "No selected feeds were supplied.", {
        fieldPath: "selectedFeeds",
      }),
    );
  }

  const itemIds = new Map<string, number>();
  const byScopedIdentity = new Map<
    string,
    Array<{ index: number; feed: ClassifiedFeedRecord }>
  >();
  const byFeedId = new Map<
    string,
    Array<{ index: number; feed: ClassifiedFeedRecord }>
  >();

  items.forEach((selection, index) => {
    const selectionValue = selection as unknown;
    if (
      selectionValue === null ||
      typeof selectionValue !== "object" ||
      typeof (selectionValue as FormulationSelectedFeed).itemId !== "string"
    ) {
      diagnostics.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected feed at index ${index} has no string itemId.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
          },
        ),
      );
      return;
    }

    const itemId = (selectionValue as FormulationSelectedFeed).itemId;
    if (itemId.trim() === "") {
      diagnostics.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected item id at index ${index} must not be blank.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
            source: { value: itemId },
          },
        ),
      );
      return;
    }
    if (itemIds.has(itemId)) {
      diagnostics.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected item id "${itemId}" at indices ${itemIds.get(itemId)} and ${index}.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
            source: { value: itemId },
          },
        ),
      );
    } else {
      itemIds.set(itemId, index);
    }

    const feed = (selectionValue as FormulationSelectedFeed).feed;
    if (feed === null || typeof feed !== "object") {
      diagnostics.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has no source record.`,
          {
            fieldPath: `selectedFeeds[${index}].feed`,
          },
        ),
      );
      return;
    }

    const identity = feed.identity;
    const identityValid =
      identity !== null &&
      typeof identity === "object" &&
      typeof identity.feedId === "string" &&
      identity.feedId.trim() !== "" &&
      typeof identity.sourceDataset === "string" &&
      identity.sourceDataset.trim() !== "" &&
      typeof identity.speciesScope === "string" &&
      identity.speciesScope.trim() !== "";

    if (!identityValid) {
      diagnostics.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has an invalid source feed identity.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity`,
            source: { value: identity },
          },
        ),
      );
      if (identity === null || typeof identity !== "object") return;
    }

    if (
      typeof identity.sourceRef !== "string" ||
      identity.sourceRef.trim() === ""
    ) {
      diagnostics.push(
        fatalError(
          "MISSING_FEED_SOURCE_REFERENCE",
          `Selected feed "${identity.feedId}" has no source reference.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.sourceRef`,
            feedId: identity.feedId,
            source: {
              dataset: identity.sourceDataset,
              file: identity.sourceRef,
            },
          },
        ),
      );
    }

    const classification = feed.classification;
    if (
      classification === null ||
      typeof classification !== "object" ||
      classification.status === undefined
    ) {
      diagnostics.push(
        feedDiagnostic(
          "UNRESOLVED_FEED_CLASSIFICATION",
          `Feed "${identity.feedId}" has no classification result.`,
          {
            feed,
            itemId,
            index,
            fieldPath: `selectedFeeds[${index}].feed.classification`,
            value: null,
          },
        ),
      );
      markUnresolved();
    } else if (classification.status !== "known") {
      diagnostics.push(
        feedDiagnostic(
          "UNRESOLVED_FEED_CLASSIFICATION",
          classification.diagnostics[0]?.message ??
            `Feed "${identity.feedId}" has unresolved classification status "${classification.status}".`,
          {
            feed,
            itemId,
            index,
            fieldPath: `selectedFeeds[${index}].feed.classification`,
            value: classification.status,
          },
        ),
      );
      markUnresolved();
    }

    const checkDescriptor = (
      descriptor: ClassifiedFeedRecord["cp"] | null | undefined,
      nutrient: "cp" | "de" | "dm",
    ): void => {
      if (descriptor === null || typeof descriptor !== "object") {
        diagnostics.push(
          feedDiagnostic(
            "INVALID_FEED_NUTRIENT_ANALYSIS",
            `${nutrient.toUpperCase()} analysis descriptor is missing.`,
            {
              feed,
              itemId,
              index,
              fieldPath: `selectedFeeds[${index}].feed.${
                nutrient === "dm" ? "dryMatter" : nutrient
              }`,
              value: null,
            },
          ),
        );
        markUnresolved();
        return;
      }
      checkFeedDescriptor(descriptor, nutrient, {
        feed,
        itemId,
        index,
        diagnostics,
        markUnresolved,
        requiresDm,
      });
    };

    checkDescriptor(feed.cp, "cp");
    checkDescriptor(feed.de, "de");
    checkDescriptor(feed.dryMatter, "dm");

    if (identityValid) {
      const scoped = getScopedFeedIdentity(feed);
      const scopedEntries = byScopedIdentity.get(scoped);
      if (scopedEntries) scopedEntries.push({ index, feed });
      else byScopedIdentity.set(scoped, [{ index, feed }]);

      const feedIdEntries = byFeedId.get(identity.feedId);
      if (feedIdEntries) feedIdEntries.push({ index, feed });
      else byFeedId.set(identity.feedId, [{ index, feed }]);
    }
  });

  // Cross-feed identity checks (after per-feed checks, deterministic order).
  for (const [scoped, entries] of byScopedIdentity) {
    if (entries.length < 2) continue;
    const first = entries[0]!.feed;
    const identical = entries.every(
      (entry) =>
        entry.feed === first ||
        feedFingerprint(entry.feed) === feedFingerprint(first),
    );
    const itemIdsText = entries
      .map((entry) => `selectedFeeds[${entry.index}]`)
      .join(", ");
    if (identical) {
      diagnostics.push(
        warningError(
          "DUPLICATE_SOURCE_FEED_IDENTITY",
          `Source feed ${describeScopedFeedIdentity(first)} is selected more than once (${itemIdsText}); each selection has a distinct itemId and is preserved explicitly.`,
          {
            feedId: first.identity.feedId,
            fieldPath: `selectedFeeds[${entries[0]!.index}].feed.identity`,
            source: {
              dataset: first.identity.sourceDataset,
              file: first.identity.sourceRef,
              value: entries.map((entry) => entry.index),
            },
          },
        ),
      );
    } else {
      diagnostics.push(
        fatalError(
          "CONFLICTING_SOURCE_FEED_IDENTITY",
          `Source feed ${describeScopedFeedIdentity(first)} is claimed by multiple distinct records (${itemIdsText}).`,
          {
            feedId: first.identity.feedId,
            fieldPath: `selectedFeeds[${entries[0]!.index}].feed.identity`,
            source: {
              dataset: first.identity.sourceDataset,
              file: first.identity.sourceRef,
              value: entries.map((entry) => entry.index),
            },
          },
        ),
      );
    }
  }

  for (const [feedId, entries] of byFeedId) {
    const scoped = new Set(
      entries.map((entry) => getScopedFeedIdentity(entry.feed)),
    );
    if (scoped.size < 2) continue;
    diagnostics.push(
      warningError(
        "FEED_ID_SHARED_ACROSS_NAMESPACES",
        `Feed id "${feedId}" appears in multiple source namespaces; they remain distinct scoped identities.`,
        {
          feedId,
          fieldPath: `selectedFeeds[${entries[0]!.index}].feed.identity`,
          source: {
            dataset: entries[0]!.feed.identity.sourceDataset,
            file: entries[0]!.feed.identity.sourceRef,
            value: [...scoped],
          },
        },
      ),
    );
  }

  // -------------------------------------------------------------------------
  // Formulation settings (explicit only, no defaults)
  // -------------------------------------------------------------------------

  let settingsCopy: FormulationSettings | undefined;
  if (input.settings !== undefined && input.settings !== null) {
    if (typeof input.settings !== "object") {
      diagnostics.push(
        fatalError(
          "UNSUPPORTED_FORMULATION_SETTING",
          "Formulation settings must be an object.",
          {
            fieldPath: "settings",
          },
        ),
      );
    } else {
      const settings = input.settings as FormulationSettings;
      if (
        settings.quantityBasis !== undefined &&
        settings.quantityBasis !== "kgDMPerDay" &&
        settings.quantityBasis !== "kgAsFedPerDay"
      ) {
        diagnostics.push(
          fatalError(
            "UNSUPPORTED_FORMULATION_SETTING",
            `Unsupported quantityBasis "${String(settings.quantityBasis)}".`,
            {
              fieldPath: "settings.quantityBasis",
              source: { value: settings.quantityBasis },
            },
          ),
        );
      }
      if (
        settings.objectivePolicy !== undefined &&
        settings.objectivePolicy !== "feasibility" &&
        settings.objectivePolicy !== "cost"
      ) {
        diagnostics.push(
          fatalError(
            "UNSUPPORTED_FORMULATION_SETTING",
            `Unsupported objectivePolicy "${String(settings.objectivePolicy)}".`,
            {
              fieldPath: "settings.objectivePolicy",
              source: { value: settings.objectivePolicy },
            },
          ),
        );
      }
      settingsCopy = {
        ...(settings.quantityBasis !== undefined
          ? { quantityBasis: settings.quantityBasis }
          : {}),
        ...(settings.objectivePolicy !== undefined
          ? { objectivePolicy: settings.objectivePolicy }
          : {}),
      };
    }
  }

  // -------------------------------------------------------------------------
  // Result
  // -------------------------------------------------------------------------

  if (diagnostics.some((diagnostic) => diagnostic.blocksProgression)) {
    return { ok: false, diagnostics };
  }

  const completeness: FormulationRequestCompleteness = unresolvedUpstream
    ? "partial"
    : "complete";

  const request = deepFreeze({
    id: (input.identity as FormulationRequestIdentity).id,
    schemaVersion: FORMULATION_REQUEST_SCHEMA_VERSION,
    ...((input.identity as FormulationRequestIdentity).correlationId !==
    undefined
      ? {
          correlationId: (input.identity as FormulationRequestIdentity)
            .correlationId,
        }
      : {}),
    horse: cloneImmutable(input.horse),
    selectedFeeds: items.map((selection) =>
      deepFreeze({
        itemId: selection.itemId,
        feed: cloneImmutable(selection.feed),
      }),
    ),
    ...(settingsCopy !== undefined
      ? { settings: deepFreeze(settingsCopy) }
      : {}),
    completeness: completeness,
    diagnostics: diagnostics.filter(
      (diagnostic) => !diagnostic.blocksProgression,
    ),
  });

  return { ok: true, request };
}

function describeMissingHorse(snapshot: HorseRequirementSnapshot): string {
  const missing: string[] = [];
  if (isMissingRequirement(snapshot.cp)) missing.push("CP");
  if (isMissingRequirement(snapshot.de)) missing.push("DE");
  if (isMissingRequirement(snapshot.dfiLower)) missing.push("DFI lower");
  if (isMissingRequirement(snapshot.dfiUpper)) missing.push("DFI upper");
  return missing.length > 0
    ? missing.join(", ")
    : "none reported by the snapshot state";
}
