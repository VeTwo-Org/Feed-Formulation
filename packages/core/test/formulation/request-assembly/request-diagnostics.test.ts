//==========================================================================================//
//  Formulation Domain — Phase 04 Diagnostic Codes, Ordering, and Paths Tests             //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import type {
  HorseRequirementSnapshot,
  HorseRequirementsAdapterResult,
} from "../../../calc/formulation/types";
import {
  missingDescriptor,
  realClassifiedFeed,
  realHorseResult,
  realHorseResultMissingCp,
  realHorseResultMissingCpAndDe,
  requestInput,
  selection,
  syntheticFeed,
  syntheticFeedWithIdentity,
} from "./helpers";

const horse = realHorseResult(500);
const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");

function assemble(
  feeds: ReadonlyArray<{ itemId: string; feed: ClassifiedFeedRecord }>,
  horseResult: HorseRequirementsAdapterResult = horse,
) {
  return assembleFormulationRequest(requestInput(horseResult, feeds));
}

function presentDescriptor(value: number) {
  return {
    status: "present" as const,
    value,
    unit: "%",
    basis: "asFed" as const,
    fieldPath: "cp",
    source: "data/horse/feeds.json",
  };
}

function partialHorseWithMissingDfi(): HorseRequirementsAdapterResult {
  const base = structuredClone(horse) as HorseRequirementsAdapterResult;
  const snapshot: HorseRequirementSnapshot = {
    ...base.snapshot,
    dfiLower: { kind: "missing" },
    dfiUpper: { kind: "missing" },
  };
  return {
    ...base,
    state: "partial",
    snapshot,
    observations: { ...base.observations },
  };
}

function nonHorseHorse(): HorseRequirementsAdapterResult {
  const base = structuredClone(horse) as HorseRequirementsAdapterResult;
  return {
    ...base,
    horse: { ...base.horse, species: "cow" as "horse" },
    snapshot: {
      ...base.snapshot,
      horse: { ...base.snapshot.horse, species: "cow" as "horse" },
    },
  };
}

describe("Phase 04 — diagnostic coverage", () => {
  it("reports missing request id, invalid request id, and unsupported schema version", () => {
    const base = requestInput(horse, [selection("item-0", alfalfa)]);

    const missingId = assembleFormulationRequest({
      ...base,
      identity: { id: undefined as unknown as string, schemaVersion: "1.0" },
    });
    expect(missingId.ok).toBe(false);
    if (missingId.ok) return;
    expect(missingId.diagnostics[0]?.code).toBe("MISSING_REQUEST_ID");

    const invalidId = assembleFormulationRequest({
      ...base,
      identity: { id: "\u0001", schemaVersion: "1.0" },
    });
    expect(invalidId.ok).toBe(false);
    if (invalidId.ok) return;
    expect(invalidId.diagnostics[0]?.code).toBe("INVALID_REQUEST_ID");

    const badSchema = assembleFormulationRequest({
      ...base,
      identity: { id: "req-1", schemaVersion: "9.9" },
    });
    expect(badSchema.ok).toBe(false);
    if (badSchema.ok) return;
    expect(badSchema.diagnostics[0]?.code).toBe(
      "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
    );
  });

  it("reports every feed selection shape and identity failure", () => {
    const cases: Array<{
      feeds: ReadonlyArray<{ itemId: string; feed: ClassifiedFeedRecord }>;
      code: string;
      fieldPath: string;
    }> = [
      {
        feeds: [],
        code: "EMPTY_FEED_LIST",
        fieldPath: "selectedFeeds",
      },
      {
        feeds: [selection("same", alfalfa), selection("same", alfalfa)],
        code: "DUPLICATE_SELECTED_ITEM_ID",
        fieldPath: "selectedFeeds[1].itemId",
      },
      {
        feeds: [
          selection(
            "item-0",
            syntheticFeedWithIdentity({
              feedId: "",
              displayName: "Empty",
              speciesScope: "horse",
              sourceDataset: "data/horse/feeds.json",
              sourceRef: "data/horse/feeds.json",
            }),
          ),
        ],
        code: "INVALID_SOURCE_FEED_IDENTITY",
        fieldPath: "selectedFeeds[0].feed.identity",
      },
      {
        feeds: [
          selection(
            "item-0",
            syntheticFeedWithIdentity({
              feedId: "no_ref",
              displayName: "No Ref",
              speciesScope: "horse",
              sourceDataset: "data/horse/feeds.json",
              sourceRef: "",
            }),
          ),
        ],
        code: "MISSING_FEED_SOURCE_REFERENCE",
        fieldPath: "selectedFeeds[0].feed.identity.sourceRef",
      },
      {
        feeds: [selection("", alfalfa)],
        code: "INVALID_SELECTED_ITEM_ID",
        fieldPath: "selectedFeeds[0].itemId",
      },
    ];

    for (const testCase of cases) {
      const result = assemble(testCase.feeds);
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(
        result.diagnostics.some(
          (diagnostic) => diagnostic.code === testCase.code,
        ),
      ).toBe(true);
      expect(
        result.diagnostics.some(
          (diagnostic) => diagnostic.fieldPath === testCase.fieldPath,
        ),
      ).toBe(true);
    }
  });

  it("reports a warning for explicit repeated selection of the same source feed", () => {
    const result = assemble([
      selection("item-a", alfalfa),
      selection("item-b", alfalfa),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("complete");
    expect(result.request.diagnostics).toHaveLength(1);
    expect(result.request.diagnostics[0]).toMatchObject({
      code: "DUPLICATE_SOURCE_FEED_IDENTITY",
      severity: "warning",
      fieldPath: "selectedFeeds[0].feed.identity",
    });
  });

  it("reports conflicting source identities as fatal", () => {
    const identity = {
      feedId: "conflict",
      displayName: "Conflict",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    };
    const first = syntheticFeedWithIdentity(identity, {
      cp: { ...presentDescriptor(1), fieldPath: "cp" },
    });
    const second = syntheticFeedWithIdentity(identity, {
      cp: { ...presentDescriptor(2), fieldPath: "cp" },
    });

    const result = assemble([
      selection("item-a", first),
      selection("item-b", second),
    ]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "CONFLICTING_SOURCE_FEED_IDENTITY",
      severity: "fatal",
    });
  });

  it("reports missing horse snapshot and unsupported species", () => {
    const missing = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      horse: undefined as unknown as HorseRequirementsAdapterResult,
    });
    expect(missing.ok).toBe(false);
    if (missing.ok) return;
    expect(missing.diagnostics[0]?.code).toBe("MISSING_HORSE_SNAPSHOT");

    const nonHorse = assemble([selection("item-0", alfalfa)], nonHorseHorse());
    expect(nonHorse.ok).toBe(false);
    if (nonHorse.ok) return;
    expect(nonHorse.diagnostics[0]).toMatchObject({
      code: "UNSUPPORTED_SPECIES",
      fieldPath: "horse.snapshot.horse.species",
    });
  });

  it("reports unresolved CP and DE together while preserving DFI", () => {
    const result = assemble(
      [selection("item-0", alfalfa)],
      realHorseResultMissingCpAndDe(500),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    expect(result.request.horse.snapshot.cp).toEqual({ kind: "missing" });
    expect(result.request.horse.snapshot.de).toEqual({ kind: "missing" });
    expect(result.request.horse.snapshot.dfiLower.value).toBe(7.5);
    const codes = result.request.diagnostics.map(
      (diagnostic) => diagnostic.code,
    );
    expect(codes).toContain("UNRESOLVED_CP_REQUIREMENT");
    expect(codes).toContain("UNRESOLVED_DE_REQUIREMENT");
    expect(codes).toContain("INCOMPLETE_HORSE_SNAPSHOT");
  });

  it("reports incomplete horse snapshots and unresolved CP without failing assembly", () => {
    const result = assemble(
      [selection("item-0", alfalfa)],
      realHorseResultMissingCp(500),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    const codes = result.request.diagnostics.map(
      (diagnostic) => diagnostic.code,
    );
    expect(codes).toContain("INCOMPLETE_HORSE_SNAPSHOT");
    expect(codes).toContain("UNRESOLVED_CP_REQUIREMENT");
    expect(codes).not.toContain("UNRESOLVED_DFI_LOWER");
  });

  it("reports unresolved DFI bounds from the horse snapshot", () => {
    const result = assemble(
      [selection("item-0", alfalfa)],
      partialHorseWithMissingDfi(),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    const codes = result.request.diagnostics.map(
      (diagnostic) => diagnostic.code,
    );
    expect(codes).toContain("INCOMPLETE_HORSE_SNAPSHOT");
    expect(codes).toContain("UNRESOLVED_DFI_LOWER");
    expect(codes).toContain("UNRESOLVED_DFI_UPPER");
  });

  it("reports invalid, ambiguous, and unknown nutrient analyses without zero-filling", () => {
    const baseIdentity = {
      feedId: "synthetic_feed",
      displayName: "Synthetic Feed",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    };
    const invalid = syntheticFeedWithIdentity(
      { ...baseIdentity, feedId: "feed-invalid" },
      {
        cp: { ...missingDescriptor(), status: "invalid", value: -1 },
        de: { ...missingDescriptor(), status: "ambiguous", unit: "Mcal/kg" },
      },
    );
    const badUnit = syntheticFeedWithIdentity(
      { ...baseIdentity, feedId: "feed-unit" },
      {
        cp: {
          ...missingDescriptor(),
          status: "present",
          value: 5,
          unit: "J/kg",
        },
      },
    );

    const result = assemble([
      selection("item-invalid", invalid),
      selection("item-unit", badUnit),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    const codes = result.request.diagnostics.map(
      (diagnostic) => diagnostic.code,
    );
    expect(codes).toContain("INVALID_FEED_NUTRIENT_ANALYSIS");
    expect(codes).toContain("AMBIGUOUS_FEED_NUTRIENT_ANALYSIS");
    expect(codes).toContain("UNKNOWN_FEED_NUTRIENT_UNIT");
    expect(result.request.selectedFeeds[0]?.feed.cp.value).toBe(-1);
    expect(result.request.selectedFeeds[1]?.feed.cp.value).toBe(5);
  });

  it("reports malformed classification and nutrient descriptors without throwing", () => {
    const baseIdentity = {
      feedId: "synthetic_feed",
      displayName: "Synthetic Feed",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    };
    const noClassification = syntheticFeedWithIdentity(
      { ...baseIdentity, feedId: "feed-no-classification" },
      {
        classification:
          null as unknown as ClassifiedFeedRecord["classification"],
        cp: missingDescriptor(),
      },
    );
    const noCp = syntheticFeedWithIdentity(
      { ...baseIdentity, feedId: "feed-no-cp" },
      { cp: null as unknown as ClassifiedFeedRecord["cp"] },
    );

    const result = assemble([
      selection("item-no-classification", noClassification),
      selection("item-no-cp", noCp),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    const codes = result.request.diagnostics.map(
      (diagnostic) => diagnostic.code,
    );
    expect(codes).toContain("UNRESOLVED_FEED_CLASSIFICATION");
    expect(codes).toContain("INVALID_FEED_NUTRIENT_ANALYSIS");
  });

  it("reports a missing source reference together with feed data diagnostics", () => {
    const feed = syntheticFeedWithIdentity(
      {
        feedId: "no_ref_with_data",
        displayName: "No Ref With Data",
        speciesScope: "horse",
        sourceDataset: "data/horse/feeds.json",
        sourceRef: "",
      },
      { cp: missingDescriptor() },
    );

    const result = assemble([selection("item-0", feed)]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
    expect(codes).toContain("MISSING_FEED_SOURCE_REFERENCE");
    expect(codes).toContain("MISSING_FEED_CP_ANALYSIS");
  });

  it("reports an invalid source identity together with feed data diagnostics", () => {
    const feed = syntheticFeedWithIdentity(
      {
        feedId: "",
        displayName: "Invalid Identity",
        speciesScope: "horse",
        sourceDataset: "data/horse/feeds.json",
        sourceRef: "data/horse/feeds.json",
      },
      { cp: missingDescriptor() },
    );

    const result = assemble([selection("item-0", feed)]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
    expect(codes).toContain("INVALID_SOURCE_FEED_IDENTITY");
    expect(codes).toContain("MISSING_FEED_CP_ANALYSIS");
  });

  it("rejects unsupported settings and preserves the setting path", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      settings: { objectivePolicy: "unknown" } as never,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "UNSUPPORTED_FORMULATION_SETTING",
      fieldPath: "settings.objectivePolicy",
    });
  });

  it("returns all diagnostics on failure without losing warnings", () => {
    const unresolved = syntheticFeed({
      classification: { status: "unknown", diagnostics: [] },
      cp: missingDescriptor(),
    });
    const invalidIdentity = syntheticFeedWithIdentity({
      feedId: "",
      displayName: "Invalid",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    });

    const result = assemble([
      selection("same", alfalfa),
      selection("same", unresolved),
      selection("third", invalidIdentity),
    ]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
    expect(codes).toContain("DUPLICATE_SELECTED_ITEM_ID");
    expect(codes).toContain("UNRESOLVED_FEED_CLASSIFICATION");
    expect(codes).toContain("MISSING_FEED_CP_ANALYSIS");
    expect(codes).toContain("INVALID_SOURCE_FEED_IDENTITY");
    expect(
      result.diagnostics.some((diagnostic) => !diagnostic.blocksProgression),
    ).toBe(true);
  });

  it("orders diagnostics deterministically across identity, horse, feeds, and settings", () => {
    const unresolved = syntheticFeed({
      classification: { status: "unknown", diagnostics: [] },
      cp: missingDescriptor(),
    });
    const invalidIdentity = syntheticFeedWithIdentity({
      feedId: "",
      displayName: "Invalid",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    });

    const build = () =>
      assembleFormulationRequest({
        ...requestInput(horse, [
          selection("same", alfalfa),
          selection("same", unresolved),
          selection("third", invalidIdentity),
        ]),
        settings: { quantityBasis: "bad" } as never,
      });

    const first = build();
    const second = build();

    expect(first.ok).toBe(false);
    expect(second.ok).toBe(false);
    if (first.ok || second.ok) return;
    expect(first.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(
      second.diagnostics.map((diagnostic) => diagnostic.code),
    );
    expect(first.diagnostics.map((diagnostic) => diagnostic.code)).toEqual([
      "DUPLICATE_SELECTED_ITEM_ID",
      "UNRESOLVED_FEED_CLASSIFICATION",
      "MISSING_FEED_CP_ANALYSIS",
      "INVALID_SOURCE_FEED_IDENTITY",
      "UNSUPPORTED_FORMULATION_SETTING",
    ]);
  });

  it("distinguishes assembly failure from an assembled partial request", () => {
    const empty = assemble([], horse);
    expect(empty.ok).toBe(false);

    const partial = assemble(
      [selection("item-0", alfalfa)],
      realHorseResultMissingCp(500),
    );
    expect(partial.ok).toBe(true);
    if (!partial.ok) return;
    expect(partial.request.completeness).toBe("partial");
    expect(
      partial.request.diagnostics.some(
        (diagnostic) => !diagnostic.blocksProgression,
      ),
    ).toBe(true);
  });
});
