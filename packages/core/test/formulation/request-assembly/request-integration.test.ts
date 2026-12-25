//==========================================================================================//
//  Formulation Domain — Phase 04 Real-Domain Integration Tests                           //
//  Phase 02 classified feeds + Phase 03 adapter -> Phase 04 request.                     //
//  Expected values come from the upstream APIs, never from the assembler.                 //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { resolveAnimalStatus } from "../../../calc/animal-status";
import { dailyFeedIntake } from "../../../calc/consumption";
import { nutrientRequirement } from "../../../calc/requirements";
import {
  classifyFeedRecord,
  getFeedById,
} from "../../../calc/formulation/classification";
import { adaptHorseRequirements } from "../../../calc/formulation/horseRequirements";
import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import { requestInput, selection, syntheticFeed } from "./helpers";

const CASES: Array<{ label: string; extra: Record<string, unknown> }> = [
  {
    label: "adult_average",
    extra: {
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "average",
    },
  },
  {
    label: "adult_high",
    extra: {
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "high",
    },
  },
  {
    label: "adult_minimum",
    extra: {
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "minimum",
    },
  },
  {
    label: "working_light",
    extra: {
      ageInMonths: 60,
      sex: "gelding",
      productionCategory: "worker",
      workIntensity: "light",
    },
  },
  {
    label: "working_moderate",
    extra: {
      ageInMonths: 60,
      sex: "gelding",
      productionCategory: "worker",
      workIntensity: "moderate",
    },
  },
  {
    label: "working_heavy",
    extra: {
      ageInMonths: 60,
      sex: "gelding",
      productionCategory: "worker",
      workIntensity: "heavy",
    },
  },
  {
    label: "working_very_heavy",
    extra: {
      ageInMonths: 60,
      sex: "gelding",
      productionCategory: "worker",
      workIntensity: "very_heavy",
    },
  },
  { label: "growing_12m", extra: { ageInMonths: 12, sex: "gelding" } },
  { label: "growing_24m", extra: { ageInMonths: 24, sex: "gelding" } },
];

const WEIGHTS = [200, 400, 500] as const;

const SELECTED_IDS = [
  "alfalfa_hay_early_bloom",
  "oats_grain",
  "limestone",
] as const;

function classifiedSelections(): Array<{
  itemId: string;
  feed: ClassifiedFeedRecord;
}> {
  return SELECTED_IDS.map((feedId, index) => {
    const source = getFeedById(feedId);
    if (!source) throw new Error(`missing test feed: ${feedId}`);
    return selection(`item-${index}`, classifyFeedRecord(source));
  });
}

describe("Phase 04 — real Phase 02 + Phase 03 integration", () => {
  it.each(
    CASES.flatMap((testCase) =>
      WEIGHTS.map((weightKg) => [testCase.label, weightKg] as const),
    ),
  )(
    "%s @ %i kg: assembled request preserves the full upstream snapshot and selected feeds",
    (label, weightKg) => {
      const resolved = resolveAnimalStatus({
        species: "horse",
        season: "summer",
        weightKg,
        ...(CASES.find((testCase) => testCase.label === label)!.extra as never),
      });
      expect(resolved.success).toBe(true);
      if (!resolved.success) return;
      expect(resolved.statusId).toBe(label);

      const upstreamRequirements = nutrientRequirement({
        species: "horse",
        status: label,
        weightKg,
      });
      expect(upstreamRequirements.ok).toBe(true);
      if (!upstreamRequirements.ok) return;
      const cpEntry = upstreamRequirements.result.requirements.get("cp")!;
      const deEntry = upstreamRequirements.result.requirements.get("de")!;

      const upstreamDfi = dailyFeedIntake({
        species: "horse",
        status: label,
        weightKg,
      });

      const horse = adaptHorseRequirements({
        statusResult: resolved,
        weightKg,
      });
      expect(horse.state).toBe("complete");
      if (horse.state !== "complete") return;

      const selections = classifiedSelections();
      const assembled = assembleFormulationRequest(
        requestInput(horse, selections, {
          identity: {
            id: `integration-${label}-${weightKg}`,
            schemaVersion: "1.0",
          },
        }),
      );

      expect(assembled.ok).toBe(true);
      if (!assembled.ok) return;
      const request = assembled.request;

      expect(request.id).toBe(`integration-${label}-${weightKg}`);
      expect(request.schemaVersion).toBe("1.0");
      expect(request.completeness).toBe("complete");
      expect(request.diagnostics).toEqual([]);
      expect(request.horse).toEqual(horse);
      expect(request.selectedFeeds).toHaveLength(selections.length);

      // CP/DE daily totals and DFI bounds survive unchanged.
      expect(request.horse.snapshot.cp).toMatchObject({
        semantics: "minimum",
        value: cpEntry.sourceValue,
        unit: cpEntry.sourceUnit === "g" ? "g/day" : cpEntry.sourceUnit!,
      });
      expect(request.horse.snapshot.de).toMatchObject({
        semantics: "minimum",
        value: deEntry.sourceValue,
        unit: deEntry.sourceUnit === "Mcal" ? "Mcal/day" : deEntry.sourceUnit!,
      });
      expect(request.horse.snapshot.dfiLower).toMatchObject({
        semantics: "minimum",
        value: upstreamDfi.dailyFeedIntake.lowEnd,
        unit: "kg/day",
      });
      expect(request.horse.snapshot.dfiUpper).toMatchObject({
        semantics: "maximum",
        value: upstreamDfi.dailyFeedIntake.highEnd,
        unit: "kg/day",
      });
      expect(request.horse.observations.dfi).toMatchObject({
        consumptionRange: upstreamDfi.consumptionRange,
        dailyFeedIntake: upstreamDfi.dailyFeedIntake,
        basis: "asFed",
      });

      // Selected feeds and their source identities/provenance survive.
      expect(request.selectedFeeds.map((entry) => entry.itemId)).toEqual([
        "item-0",
        "item-1",
        "item-2",
      ]);
      expect(request.selectedFeeds.map((entry) => entry.feed)).toEqual(
        selections.map((entry) => entry.feed),
      );
      for (const entry of request.selectedFeeds) {
        expect(entry.feed.identity.sourceDataset).toBe("data/horse/feeds.json");
        expect(entry.feed.identity.sourceRef).toBe("data/horse/feeds.json");
        expect(entry.feed.cp.source).toBe("data/horse/feeds.json");
        expect(entry.feed.de.source).toBe("data/horse/feeds.json");
        expect(entry.feed.dryMatter.source).toBe("data/horse/feeds.json");
      }
    },
  );

  it("preserves real partial upstream data without zero-filling or discarding diagnostics", () => {
    const horse = adaptHorseRequirements(
      {
        statusResult: resolveAnimalStatus({
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 60,
          sex: "female",
          productionCategory: "maintained",
          maintenanceLevel: "average",
        }),
        weightKg: 500,
      },
      {
        nutrientRequirementFn: () => {
          const output = nutrientRequirement({
            species: "horse",
            status: "adult_average",
            weightKg: 500,
          });
          if (!output.ok) throw new Error("upstream requirements unavailable");
          return {
            ok: true,
            result: {
              ...output.result,
              requirements: new Map(
                [...output.result.requirements].filter(([key]) => key !== "cp"),
              ),
            },
          };
        },
      },
    );
    expect(horse.state).toBe("partial");

    const assembled = assembleFormulationRequest(
      requestInput(horse, classifiedSelections().slice(0, 2)),
    );

    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;
    expect(assembled.request.completeness).toBe("partial");
    expect(assembled.request.horse.snapshot.cp).toEqual({ kind: "missing" });
    expect(assembled.request.horse.snapshot.de.value).toBe(16.7);
    expect(assembled.request.horse.snapshot.dfiLower.value).toBe(7.5);
    expect(
      assembled.request.diagnostics.map((diagnostic) => diagnostic.code),
    ).toEqual(
      expect.arrayContaining([
        "INCOMPLETE_HORSE_SNAPSHOT",
        "UNRESOLVED_CP_REQUIREMENT",
      ]),
    );
  });

  it("preserves a real conflicting feed classification and keeps it selected", () => {
    const source = getFeedById("dicalcium_phosphate");
    expect(source).toBeDefined();
    if (!source) return;
    const feed = classifyFeedRecord(source);
    expect(feed.classification.status).toBe("conflicting");

    const assembled = assembleFormulationRequest(
      requestInput(
        adaptHorseRequirements({
          statusResult: resolveAnimalStatus({
            species: "horse",
            season: "summer",
            weightKg: 500,
            ageInMonths: 60,
            sex: "female",
            productionCategory: "maintained",
            maintenanceLevel: "average",
          }),
          weightKg: 500,
        }),
        [selection("mineral", feed)],
      ),
    );

    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;
    expect(assembled.request.completeness).toBe("partial");
    expect(assembled.request.selectedFeeds[0]?.feed.classification.status).toBe(
      "conflicting",
    );
    expect(
      assembled.request.selectedFeeds[0]?.feed.classification.conflictingValues,
    ).toEqual(["mineral_phosphorus", "mineral_calcium"]);
    expect(
      assembled.request.diagnostics.some(
        (diagnostic) => diagnostic.code === "UNRESOLVED_FEED_CLASSIFICATION",
      ),
    ).toBe(true);
  });

  it("does not enrich the feed collection with unselected catalog entries", () => {
    const feed = syntheticFeed();
    const assembled = assembleFormulationRequest(
      requestInput(
        adaptHorseRequirements({
          statusResult: resolveAnimalStatus({
            species: "horse",
            season: "summer",
            weightKg: 500,
            ageInMonths: 60,
            sex: "female",
            productionCategory: "maintained",
            maintenanceLevel: "average",
          }),
          weightKg: 500,
        }),
        [selection("only-item", feed)],
      ),
    );

    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;
    expect(assembled.request.selectedFeeds).toHaveLength(1);
    expect(assembled.request.selectedFeeds[0]?.feed.identity.feedId).toBe(
      "synthetic_feed",
    );
  });

  it("preserves selected order and does not reorder or deduplicate by name", () => {
    const feeds = classifiedSelections();
    const assembled = assembleFormulationRequest(
      requestInput(
        adaptHorseRequirements({
          statusResult: resolveAnimalStatus({
            species: "horse",
            season: "summer",
            weightKg: 500,
            ageInMonths: 60,
            sex: "female",
            productionCategory: "maintained",
            maintenanceLevel: "average",
          }),
          weightKg: 500,
        }),
        [
          selection("z-last", feeds[2]!.feed),
          selection("a-first", feeds[0]!.feed),
          selection("m-middle", feeds[1]!.feed),
        ],
      ),
    );

    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;
    expect(
      assembled.request.selectedFeeds.map((entry) => entry.itemId),
    ).toEqual(["z-last", "a-first", "m-middle"]);
    expect(
      assembled.request.selectedFeeds.map(
        (entry) => entry.feed.identity.feedId,
      ),
    ).toEqual(["limestone", "alfalfa_hay_early_bloom", "oats_grain"]);
  });
});
