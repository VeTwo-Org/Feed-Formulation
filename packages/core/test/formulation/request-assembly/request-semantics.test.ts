//==========================================================================================//
//  Formulation Domain — Phase 04 Unit, Basis, Semantics, and Provenance Tests            //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import type { HorseRequirementsAdapterResult } from "../../../calc/formulation/types";
import {
  missingDescriptor,
  realClassifiedFeed,
  realHorseResult,
  requestInput,
  selection,
  syntheticFeed,
} from "./helpers";

const horse = realHorseResult(500);
const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");

function assemble(
  feeds: ReadonlyArray<{ itemId: string; feed: ClassifiedFeedRecord }>,
  horseResult: HorseRequirementsAdapterResult = horse,
) {
  return assembleFormulationRequest(requestInput(horseResult, feeds));
}

describe("Phase 04 — requirement and DFI preservation", () => {
  it("keeps CP as a daily total, not the normalized concentration", () => {
    const result = assemble([selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const cp = result.request.horse.snapshot.cp;
    expect(cp).toMatchObject({
      semantics: "minimum",
      value: 630,
      unit: "g/day",
    });
    expect(cp).not.toHaveProperty("value", 0.63);
    expect(result.request.horse.observations.cp).toMatchObject({
      sourceValue: 630,
      sourceUnit: "g",
      reportedValue: 0.63,
      reportedUnit: "kg",
      timeBasis: "dailyTotal",
      basis: undefined,
    });
  });

  it("keeps DE as a daily total, not the normalized concentration", () => {
    const result = assemble([selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.horse.snapshot.de).toMatchObject({
      semantics: "minimum",
      value: 16.7,
      unit: "Mcal/day",
    });
    expect(result.request.horse.observations.de).toMatchObject({
      sourceValue: 16.7,
      sourceUnit: "Mcal/day",
      reportedValue: 0.0334,
      reportedUnit: "Mcal/kg",
      timeBasis: "dailyTotal",
    });
  });

  it("preserves DFI percent and kg/day bounds without conversion or rounding", () => {
    const result = assemble([selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.horse.snapshot.dfiLower).toMatchObject({
      semantics: "minimum",
      value: 7.5,
      unit: "kg/day",
    });
    expect(result.request.horse.snapshot.dfiUpper).toMatchObject({
      semantics: "maximum",
      value: 10,
      unit: "kg/day",
    });
    expect(result.request.horse.observations.dfi).toMatchObject({
      consumptionRange: { lowEnd: 1.5, highEnd: 2, unit: "%" },
      dailyFeedIntake: { lowEnd: 7.5, highEnd: 10, unit: "kg/day" },
      basis: "asFed",
      weightKg: 500,
      statusId: "adult_average",
    });
    expect(JSON.stringify(result.request.horse.snapshot)).not.toContain(
      "kg DM/day",
    );
  });

  it("preserves requirement semantics including target and range", () => {
    const synthetic = realHorseResult(500, {
      syntheticSemanticsOverride: { cp: "target", de: "range" },
    });
    expect(synthetic.state).toBe("complete");
    if (synthetic.state !== "complete") return;
    expect(synthetic.snapshot.cp.semantics).toBe("target");
    expect(synthetic.snapshot.de.semantics).toBe("range");

    const result = assemble([selection("item-0", alfalfa)], synthetic);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.horse.snapshot.cp.semantics).toBe("target");
    expect(result.request.horse.snapshot.de.semantics).toBe("range");
    expect(result.request.horse.snapshot.dfiLower.semantics).toBe("minimum");
    expect(result.request.horse.snapshot.dfiUpper.semantics).toBe("maximum");
  });

  it("preserves requirement source and provenance without recomputation", () => {
    const result = assemble([selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.horse.snapshot.cp.source).toContain(
      "nutrientRequirement()",
    );
    expect(result.request.horse.snapshot.de.source).toContain(
      "nutrientRequirement()",
    );
    expect(result.request.horse.snapshot.dfiLower.source).toContain(
      "dailyFeedIntake()",
    );
    expect(result.request.horse.snapshot.dfiUpper.source).toContain(
      "dailyFeedIntake()",
    );
  });
});

describe("Phase 04 — feed analysis preservation", () => {
  it("preserves original CP/DE/DM values, units, bases, and provenance", () => {
    const result = assemble([selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const feed = result.request.selectedFeeds[0]!.feed;

    expect(feed.identity).toMatchObject({
      feedId: "alfalfa_hay_early_bloom",
      displayName: "Alfalfa Hay, Early Bloom",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    });
    expect(feed.classification).toMatchObject({
      status: "known",
      classification: "roughage",
    });
    expect(feed.cp).toMatchObject({
      status: "present",
      value: 18,
      unit: "%",
      basis: "asFed",
      fieldPath: "cp",
      source: "data/horse/feeds.json",
    });
    expect(feed.de).toMatchObject({
      status: "present",
      value: 2.24,
      unit: "Mcal/kg",
      basis: "asFed",
      fieldPath: "de",
      source: "data/horse/feeds.json",
    });
    expect(feed.dryMatter).toMatchObject({
      status: "present",
      value: 90.5,
      unit: "%",
      basis: "asFed",
      fieldPath: "dm",
      source: "data/horse/feeds.json",
    });
    expect(feed.inputUnmutated).toBe(true);
  });

  it("does not convert or relabel feed analyses", () => {
    const result = assemble([selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const feed = result.request.selectedFeeds[0]!.feed;
    expect(feed.cp.value).toBe(18);
    expect(feed.de.value).toBe(2.24);
    expect(feed.dryMatter.value).toBe(90.5);
    expect(feed.cp.unit).toBe("%");
    expect(feed.de.unit).toBe("Mcal/kg");
    expect(feed.dryMatter.unit).toBe("%");
    expect(feed.cp.basis).toBe("asFed");
    expect(feed.de.basis).toBe("asFed");
    expect(feed.dryMatter.basis).toBe("asFed");
  });

  it("preserves missing, invalid, ambiguous, and unresolved classifications without zero-filling", () => {
    const feed = syntheticFeed({
      classification: { status: "unknown", diagnostics: [] },
      cp: missingDescriptor({ value: undefined }),
      de: { ...missingDescriptor(), unit: "Mcal/kg", fieldPath: "de" },
      dryMatter: { ...missingDescriptor(), value: undefined, fieldPath: "dm" },
    });

    const result = assemble([selection("item-0", feed)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    const preserved = result.request.selectedFeeds[0]!.feed;
    expect(preserved.classification.status).toBe("unknown");
    expect(preserved.cp.status).toBe("missing");
    expect(preserved.cp.value).toBeUndefined();
    expect(preserved.de.status).toBe("missing");
    expect(preserved.dryMatter.status).toBe("missing");
    expect(preserved.cp.value).not.toBe(0);
    const codes = result.request.diagnostics.map(
      (diagnostic) => diagnostic.code,
    );
    expect(codes).toContain("UNRESOLVED_FEED_CLASSIFICATION");
    expect(codes).toContain("MISSING_FEED_CP_ANALYSIS");
    expect(codes).toContain("MISSING_FEED_DE_ANALYSIS");
    expect(codes).toContain("MISSING_FEED_DM_ANALYSIS");
  });

  it("preserves an unresolved measurement basis without converting the value", () => {
    const feed = syntheticFeed({
      cp: {
        ...missingDescriptor(),
        status: "present",
        value: 10,
        basis: undefined,
      },
    });

    const result = assemble([selection("item-0", feed)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    expect(result.request.selectedFeeds[0]?.feed.cp).toMatchObject({
      status: "present",
      value: 10,
      unit: "%",
      basis: undefined,
    });
    expect(result.request.diagnostics[0]).toMatchObject({
      code: "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
      severity: "warning",
    });
  });

  it("preserves conflicting classifications from the real catalog", () => {
    const feed = realClassifiedFeed("dicalcium_phosphate");
    expect(feed.classification.status).toBe("conflicting");

    const result = assemble([selection("item-0", feed)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    expect(result.request.selectedFeeds[0]?.feed.classification.status).toBe(
      "conflicting",
    );
    expect(
      result.request.selectedFeeds[0]?.feed.classification.conflictingValues,
    ).toEqual(["mineral_phosphorus", "mineral_calcium"]);
    expect(
      result.request.diagnostics.some(
        (diagnostic) => diagnostic.code === "UNRESOLVED_FEED_CLASSIFICATION",
      ),
    ).toBe(true);
  });

  it("accepts a synthetic feed not present in any source catalog without enrichment", () => {
    const feed = syntheticFeed();
    const result = assemble([selection("item-0", feed)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.selectedFeeds).toHaveLength(1);
    expect(result.request.selectedFeeds[0]?.feed.identity.feedId).toBe(
      "synthetic_feed",
    );
  });
});
