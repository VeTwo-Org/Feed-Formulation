//==========================================================================================//
//  Formulation Domain — Feed Classification Tests (Phase 02)                               //
//  Synthetic fixtures: hand-crafted values with known expected outcomes.                   //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type {
  ClassifiedFeedRecord,
  FeedClassification,
  SourceFeedRecord,
} from "../../../calc/formulation/classification";
import {
  classifyFeedRecord,
  classifyFeedCatalog,
} from "../../../calc/formulation/classification";

// -----------------------------------------------------------------------------
// Fixtures: synthetic source feed records.
// -----------------------------------------------------------------------------

function record(
  feedId: string,
  overrides?: Partial<SourceFeedRecord>,
): SourceFeedRecord {
  return {
    feedId,
    cp: 18,
    de: 2.24,
    dm: 90.5,
    displayName: "Test Feed",
    type: "roughage",
    ...overrides,
  };
}

const alfalfa: SourceFeedRecord = record("alfalfa_hay_early_bloom", {
  displayName: "Alfalfa Hay, Early Bloom",
  cp: 18,
  de: 2.24,
  dm: 90.5,
  type: "roughage",
});

const barley: SourceFeedRecord = record("barley_grain", {
  displayName: "Barley Grain",
  cp: 11.7,
  de: 3.26,
  dm: 88.6,
  type: "energy",
});

const soybeanMeal: SourceFeedRecord = record("soybean_oil_meal", {
  displayName: "Soybean Oil Meal",
  cp: 49.5,
  de: 3.36,
  dm: 89.9,
  type: "protein",
});

const limestone: SourceFeedRecord = record("limestone", {
  displayName: "Limestone",
  cp: 0,
  de: 0,
  dm: 0,
  type: "mineral_calcium",
});

const dicalciumPhosphate: SourceFeedRecord = record("dicalcium_phosphate", {
  displayName: "Dicalcium Phosphate",
  cp: 0,
  de: 0,
  dm: 0,
  type: ["mineral_phosphorus", "mineral_calcium"],
});

// -----------------------------------------------------------------------------
// classifyFeedRecord — known classification.
// -----------------------------------------------------------------------------

describe("classifyFeedRecord — known classification", () => {
  it("classifies roughage as known", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.classification.status).toBe("known");
    expect(result.classification.classification).toBe("roughage");
    expect(result.classification.diagnostics).toEqual([]);
  });

  it("classifies energy as known", () => {
    const result = classifyFeedRecord(barley);
    expect(result.classification.status).toBe("known");
    expect(result.classification.classification).toBe("energy");
  });

  it("classifies protein as known", () => {
    const result = classifyFeedRecord(soybeanMeal);
    expect(result.classification.status).toBe("known");
    expect(result.classification.classification).toBe("protein");
  });

  it("classifies mineral_calcium as known", () => {
    const result = classifyFeedRecord(limestone);
    expect(result.classification.status).toBe("known");
    expect(result.classification.classification).toBe("mineral_calcium");
  });

  it("preserves feed identity", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.identity.feedId).toBe("alfalfa_hay_early_bloom");
    expect(result.identity.displayName).toBe("Alfalfa Hay, Early Bloom");
    expect(result.identity.speciesScope).toBe("horse");
    expect(result.identity.sourceDataset).toBe("data/horse/feeds.json");
  });

  it("sets inputUnmutated to true", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.inputUnmutated).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// classifyFeedRecord — unknown classification.
// -----------------------------------------------------------------------------

describe("classifyFeedRecord — unknown classification", () => {
  it("classifies unrecognized type as unknown", () => {
    const result = classifyFeedRecord(
      record("unknown_feed", { type: "byproduct" as const }),
    );
    expect(result.classification.status).toBe("unknown");
    expect(result.classification.classification).toBeUndefined();
    expect(result.classification.diagnostics).toHaveLength(1);
    expect(result.classification.diagnostics[0].code).toBe(
      "UNKNOWN_CLASSIFICATION",
    );
    expect(result.classification.diagnostics[0].severity).toBe("warning");
  });

  it("classifies array with any unrecognized value as unknown", () => {
    const result = classifyFeedRecord(
      record("mixed_feed", { type: ["roughage", "byproduct"] }),
    );
    expect(result.classification.status).toBe("unknown");
  });
});

// -----------------------------------------------------------------------------
// classifyFeedRecord — missing classification.
// -----------------------------------------------------------------------------

describe("classifyFeedRecord — missing classification", () => {
  it("classifies missing type field as missing", () => {
    const { type: _, ...rest } = record("no_type");
    const result = classifyFeedRecord(rest as SourceFeedRecord);
    expect(result.classification.status).toBe("missing");
    expect(result.classification.classification).toBeUndefined();
    expect(result.classification.diagnostics).toHaveLength(1);
    expect(result.classification.diagnostics[0].code).toBe(
      "MISSING_CLASSIFICATION",
    );
    expect(result.classification.diagnostics[0].severity).toBe("error");
  });

  it("classifies null type as missing", () => {
    const result = classifyFeedRecord(
      record("null_type", { type: null as unknown as string }),
    );
    expect(result.classification.status).toBe("missing");
  });
});

// -----------------------------------------------------------------------------
// classifyFeedRecord — conflicting classification.
// -----------------------------------------------------------------------------

describe("classifyFeedRecord — conflicting classification", () => {
  it("classifies array with distinct recognized values as conflicting", () => {
    const result = classifyFeedRecord(dicalciumPhosphate);
    expect(result.classification.status).toBe("conflicting");
    expect(result.classification.conflictingValues).toEqual([
      "mineral_phosphorus",
      "mineral_calcium",
    ]);
    expect(result.classification.diagnostics).toHaveLength(1);
    expect(result.classification.diagnostics[0].code).toBe(
      "CONFLICTING_CLASSIFICATION",
    );
    expect(result.classification.diagnostics[0].severity).toBe("warning");
  });

  it("classifies array with same recognized value twice as known", () => {
    const result = classifyFeedRecord(
      record("dup_feed", { type: ["roughage", "roughage"] }),
    );
    expect(result.classification.status).toBe("known");
    expect(result.classification.classification).toBe("roughage");
    expect(result.classification.conflictingValues).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// classifyFeedRecord — nutrient source descriptors (CP/DE/DM).
// -----------------------------------------------------------------------------

describe("classifyFeedRecord — nutrient source descriptors", () => {
  it("presents CP with unit % and basis asFed", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.cp.status).toBe("present");
    expect(result.cp.value).toBe(18);
    expect(result.cp.unit).toBe("%");
    expect(result.cp.basis).toBe("asFed");
    expect(result.cp.fieldPath).toBe("cp");
    expect(result.cp.source).toBe("data/horse/feeds.json");
    expect(result.cp.diagnostic).toBeUndefined();
  });

  it("presents DE with unit Mcal/kg and basis asFed", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.de.status).toBe("present");
    expect(result.de.value).toBe(2.24);
    expect(result.de.unit).toBe("Mcal/kg");
    expect(result.de.basis).toBe("asFed");
    expect(result.de.fieldPath).toBe("de");
    expect(result.de.source).toBe("data/horse/feeds.json");
    expect(result.de.diagnostic).toBeUndefined();
  });

  it("presents DM with unit % and basis asFed", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.dryMatter.status).toBe("present");
    expect(result.dryMatter.value).toBe(90.5);
    expect(result.dryMatter.unit).toBe("%");
    expect(result.dryMatter.basis).toBe("asFed");
    expect(result.dryMatter.fieldPath).toBe("dm");
    expect(result.dryMatter.source).toBe("data/horse/feeds.json");
    expect(result.dryMatter.diagnostic).toBeUndefined();
  });

  it("treats zero CP/DE/DM as present (not missing/invalid)", () => {
    const result = classifyFeedRecord(limestone);
    expect(result.cp.status).toBe("present");
    expect(result.cp.value).toBe(0);
    expect(result.de.status).toBe("present");
    expect(result.de.value).toBe(0);
    expect(result.dryMatter.status).toBe("present");
    expect(result.dryMatter.value).toBe(0);
  });
});

// -----------------------------------------------------------------------------
// classifyFeedCatalog — every input accounted for exactly once.
// -----------------------------------------------------------------------------

describe("classifyFeedCatalog", () => {
  it("classifies all input records exactly once", () => {
    const result = classifyFeedCatalog([
      alfalfa,
      barley,
      soybeanMeal,
      limestone,
    ]);
    expect(result.inputCount).toBe(4);
    expect(result.classifiedCount).toBe(4);
    expect(result.classified).toHaveLength(4);
    expect(result.classified.map((r) => r.identity.feedId)).toEqual([
      "alfalfa_hay_early_bloom",
      "barley_grain",
      "soybean_oil_meal",
      "limestone",
    ]);
  });

  it("collects diagnostics for non-known classifications", () => {
    const result = classifyFeedCatalog([
      alfalfa,
      record("unknown_feed", { type: "byproduct" as const }),
    ]);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0].feedId).toBe("unknown_feed");
    expect(result.diagnostics[0].code).toBe("UNKNOWN_CLASSIFICATION");
  });

  it("handles empty catalog", () => {
    const result = classifyFeedCatalog([]);
    expect(result.inputCount).toBe(0);
    expect(result.classifiedCount).toBe(0);
    expect(result.classified).toEqual([]);
    expect(result.diagnostics).toEqual([]);
  });
});

// -----------------------------------------------------------------------------
// Type-level: FeedClassification values.
// -----------------------------------------------------------------------------

describe("FeedClassification type", () => {
  it("includes all recognized classification values", () => {
    const values: FeedClassification[] = [
      "roughage",
      "energy",
      "protein",
      "mineral_calcium",
      "mineral_phosphorus",
    ];
    expect(values).toHaveLength(5);
  });
});
