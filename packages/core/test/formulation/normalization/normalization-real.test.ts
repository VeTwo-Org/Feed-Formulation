//==========================================================================================//
//  Formulation Domain — Phase 06 Real-Data Normalization Tests                             //
//  9 statuses x 3 weights, the 500 kg baseline, and partial/conflicting failures.          //
//  Expected values come from upstream APIs, never from the normalizer.                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { resolveAnimalStatus } from "../../../calc/animal-status";
import { dailyFeedIntake } from "../../../calc/consumption";
import { nutrientRequirement } from "../../../calc/requirements";
import { adaptHorseRequirements } from "../../../calc/formulation/horseRequirements";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import {
  realClassifiedFeed,
  realHorseResultMissingCp,
  selection,
} from "../request-assembly/helpers";
import {
  assembleRequest,
  real500Request,
} from "./helpers";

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

describe("Phase 06 real-data normalization", () => {
  it.each(CASES.flatMap((testCase) => WEIGHTS.map((weightKg) => [testCase.label, weightKg] as const)))(
    "%s @ %i kg normalizes CP/DE/DFI exactly from upstream",
    async (label, weightKg) => {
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

      const request = assembleRequest(
        horse,
        [
          selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
          selection("item-1", realClassifiedFeed("oats_grain")),
        ],
        undefined,
        `req-${label}-${weightKg}`,
      );
      const result = normalizeFormulationRequest(request);
      expect(result.ok).toBe(true);
      if (!result.ok) return;

      expect(result.normalized.cpRequirement.value).toBe(cpEntry.sourceValue);
      expect(result.normalized.cpRequirement.unit).toBe(
        cpEntry.sourceUnit === "g" ? "g/day" : cpEntry.sourceUnit!,
      );
      expect(result.normalized.deRequirement.value).toBe(deEntry.sourceValue);
      expect(result.normalized.deRequirement.unit).toBe(
        deEntry.sourceUnit === "Mcal" ? "Mcal/day" : deEntry.sourceUnit!,
      );
      expect(result.normalized.dfiLower.value).toBe(
        upstreamDfi.dailyFeedIntake.lowEnd,
      );
      expect(result.normalized.dfiUpper.value).toBe(
        upstreamDfi.dailyFeedIntake.highEnd,
      );
      expect(result.normalized.dfiLower.unit).toBe("kg/day");
      expect(result.normalized.dfiUpper.unit).toBe("kg/day");
      expect(result.normalized.cpCoefficients[0]!.value).toBe(180);
      expect(result.normalized.deCoefficients[0]!.value).toBe(2.24);
      expect(result.normalized.cpCoefficients[1]!.value).toBe(118);
      expect(result.normalized.deCoefficients[1]!.value).toBe(2.85);
      expect(result.metadata.completeness).toBe("complete");
      expect(result.blocking).toHaveLength(0);
    },
  );

  it("normalizes the 500 kg adult_average baseline exactly", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.cpRequirement.value).toBe(630);
    expect(result.normalized.deRequirement.value).toBe(16.7);
    expect(result.normalized.dfiLower.value).toBe(7.5);
    expect(result.normalized.dfiUpper.value).toBe(10);
    expect(result.normalized.cpCoefficients[0]!.value).toBe(180);
    expect(result.normalized.deCoefficients[0]!.value).toBe(2.24);
    expect(result.normalized.cpCoefficients[1]!.value).toBe(118);
    expect(result.normalized.deCoefficients[1]!.value).toBe(2.85);
    expect(result.normalized.cpCoefficients[2]!.value).toBe(0);
    expect(result.normalized.deCoefficients[2]!.value).toBe(0);
  });

  it("fails without output for a partial horse snapshot", () => {
    const request = assembleRequest(
      realHorseResultMissingCp(500),
      [
        selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
      ],
    );
    const result = normalizeFormulationRequest(request);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.normalized).toBeNull();
    expect(result.blocking.length).toBeGreaterThan(0);
    expect(result.metadata.completeness).toBe("partial");
  });
});