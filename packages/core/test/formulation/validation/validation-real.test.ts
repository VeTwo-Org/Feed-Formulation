//==========================================================================================//
//  Formulation Domain — Phase 05 Real-Data Validation Tests                                //
//  Expected values come from the upstream APIs, never from the validator.                  //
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
import { validateFormulationRequest } from "../../../calc/formulation/validation";
import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import {
  requestInput,
  selection,
  syntheticFeed,
} from "../request-assembly/helpers";
import { assembleValidRequest } from "./helpers";

const CASES = [
  "adult_average",
  "adult_high",
  "adult_minimum",
  "working_light",
  "working_moderate",
  "working_heavy",
  "working_very_heavy",
  "growing_12m",
  "growing_24m",
] as const;

const WEIGHTS = [200, 400, 500] as const;

const SELECTED_IDS = [
  "alfalfa_hay_early_bloom",
  "oats_grain",
  "limestone",
] as const;

function classifiedSelections(): Array<{
  readonly itemId: string;
  readonly feed: ClassifiedFeedRecord;
}> {
  return SELECTED_IDS.map((feedId, index) => {
    const source = getFeedById(feedId);
    if (!source) throw new Error(`missing test feed: ${feedId}`);
    return selection(`item-${index}`, classifyFeedRecord(source));
  });
}

function buildRequest(label: string, weightKg: number) {
  const resolved = resolveAnimalStatus({
    species: "horse",
    season: "summer",
    weightKg,
    ageInMonths: 60,
    sex: "female",
    productionCategory: "maintained",
    maintenanceLevel: "average",
  });
  if (!resolved.success) throw new Error("status resolution failed");
  const horse = adaptHorseRequirements({ statusResult: resolved, weightKg });
  return assembleFormulationRequest(
    requestInput(horse, classifiedSelections(), {
      identity: { id: `real-${label}-${weightKg}`, schemaVersion: "1.0" },
    }),
  );
}

describe("Phase 05 — real data validation", () => {
  it.each(
    CASES.flatMap((label) => WEIGHTS.map((weightKg) => [label, weightKg])),
  )(
    "%s @ %i kg: a complete assembled request validates as ready",
    (label, weightKg) => {
      const assembled = buildRequest(label, weightKg);
      expect(assembled.ok).toBe(true);
      if (!assembled.ok) return;
      expect(assembled.request.completeness).toBe("complete");

      const result = validateFormulationRequest(assembled.request);
      expect(result.ok).toBe(true);
      expect(result.completeness).toBe("complete");
      expect(result.diagnostics).toEqual([]);
      expect(result.blocking).toEqual([]);
      expect(result.metadata.requestId).toBe(`real-${label}-${weightKg}`);
      expect(result.metadata.weightKg).toBe(weightKg);
      expect(result.metadata.feedCount).toBe(3);
    },
  );

  it("rejects a real partial request with CP removed", () => {
    const resolved = resolveAnimalStatus({
      species: "horse",
      season: "summer",
      weightKg: 500,
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "average",
    });
    if (!resolved.success) throw new Error("status resolution failed");
    const requirements = nutrientRequirement({
      species: "horse",
      status: "adult_average",
      weightKg: 500,
    });
    if (!requirements.ok) throw new Error("requirements unavailable");
    const horse = adaptHorseRequirements(
      { statusResult: resolved, weightKg: 500 },
      {
        nutrientRequirementFn: () => ({
          ok: true,
          result: {
            ...requirements.result,
            requirements: new Map(
              [...requirements.result.requirements].filter(
                ([key]) => key !== "cp",
              ),
            ),
          },
        }),
      },
    );
    expect(horse.state).toBe("partial");

    const assembled = assembleFormulationRequest(
      requestInput(horse, classifiedSelections().slice(0, 2)),
    );
    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;
    expect(assembled.request.completeness).toBe("partial");

    const result = validateFormulationRequest(assembled.request);
    expect(result.ok).toBe(false);
    expect(result.completeness).toBe("partial");
    expect(result.blocking.length).toBeGreaterThan(0);
  });

  it("rejects a real conflicting feed classification", () => {
    const source = getFeedById("dicalcium_phosphate");
    expect(source).toBeDefined();
    if (!source) return;
    const feed = classifyFeedRecord(source);
    expect(feed.classification.status).toBe("conflicting");

    const resolved = resolveAnimalStatus({
      species: "horse",
      season: "summer",
      weightKg: 500,
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "average",
    });
    if (!resolved.success) throw new Error("status resolution failed");
    const horse = adaptHorseRequirements({
      statusResult: resolved,
      weightKg: 500,
    });

    const assembled = assembleFormulationRequest(
      requestInput(horse, [selection("mineral", feed)]),
    );
    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;
    expect(assembled.request.completeness).toBe("partial");

    const result = validateFormulationRequest(assembled.request);
    expect(result.ok).toBe(false);
    expect(result.completeness).toBe("partial");
    expect(
      result.blocking.some((d) => d.code === "UNRESOLVED_FEED_CLASSIFICATION"),
    ).toBe(true);
  });

  it("keeps a synthetically complete horse with valid units as ready", () => {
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
    const result = validateFormulationRequest(assembled.request);
    expect(result.ok).toBe(true);
    expect(result.completeness).toBe("complete");
  });

  it("rejects settings with an unsupported objective policy", () => {
    const { request } = assembleValidRequest();
    const bad = {
      ...request,
      settings: {
        quantityBasis: "kgAsFedPerDay",
        objectivePolicy: "undecided",
      },
    } as unknown;
    const result = validateFormulationRequest(bad);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "UNSUPPORTED_FORMULATION_SETTING"),
    ).toBe(true);
  });
});
