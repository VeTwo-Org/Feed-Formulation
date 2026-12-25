//==========================================================================================//
//  Formulation Domain — Phase 03 Real-Domain Integration Tests                             //
//  resolveAnimalStatus() -> nutrientRequirement() -> dailyFeedIntake() -> adapter.        //
//  Expected values come from the upstream APIs, never from the adapter.                    //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { resolveAnimalStatus } from "../../../calc/animal-status";
import { dailyFeedIntake } from "../../../calc/consumption";
import { nutrientRequirement } from "../../../calc/requirements";
import { adaptHorseRequirements } from "../../../calc/formulation/horseRequirements";
import { statusSuccess } from "./helpers";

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

describe("real-domain integration — horse requirements and DFI", () => {
  it.each(CASES.flatMap((c) => WEIGHTS.map((w) => [c.label, w] as const)))(
    "%s @ %i kg yields a complete snapshot matching upstream outputs",
    (label, weightKg) => {
      const resolved = resolveAnimalStatus({
        species: "horse",
        season: "summer",
        weightKg,
        ...(CASES.find((c) => c.label === label)!.extra as never),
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

      const result = adaptHorseRequirements({
        statusResult: resolved,
        weightKg,
      });

      expect(result.state).toBe("complete");
      if (result.state !== "complete") return;
      expect(result.diagnostics).toHaveLength(0);

      // CP: snapshot uses the original daily total; observation keeps reported + source.
      expect(result.snapshot.cp).toMatchObject({
        semantics: "minimum",
        value: cpEntry.sourceValue,
      });
      expect(result.snapshot.cp?.unit).toBe(
        cpEntry.sourceUnit === "g" ? "g/day" : cpEntry.sourceUnit!,
      );
      expect(result.observations.cp).toMatchObject({
        reportedValue: cpEntry.value,
        reportedUnit: cpEntry.unit,
        sourceValue: cpEntry.sourceValue,
        sourceUnit: cpEntry.sourceUnit,
        semantics: "minimum",
        timeBasis: "dailyTotal",
      });

      // DE: same guarantee; the normalized Mcal/kg is never used as the daily total.
      expect(result.snapshot.de).toMatchObject({
        semantics: "minimum",
        value: deEntry.sourceValue,
      });
      expect(result.snapshot.de?.unit).toBe(
        deEntry.sourceUnit === "Mcal" ? "Mcal/day" : deEntry.sourceUnit!,
      );
      expect(result.observations.de).toMatchObject({
        reportedValue: deEntry.value,
        reportedUnit: deEntry.unit,
        sourceValue: deEntry.sourceValue,
        sourceUnit: deEntry.sourceUnit,
        semantics: "minimum",
        timeBasis: "dailyTotal",
      });
      expect(result.observations.de?.value).not.toBe(
        result.observations.de?.reportedValue,
      );

      // DFI: percent and kg/day ranges preserved exactly (no rounding/clamping).
      expect(result.observations.dfi?.consumptionRange).toEqual(
        upstreamDfi.consumptionRange,
      );
      expect(result.observations.dfi?.dailyFeedIntake).toEqual(
        upstreamDfi.dailyFeedIntake,
      );
      expect(result.snapshot.dfiLower).toMatchObject({
        semantics: "minimum",
        value: upstreamDfi.dailyFeedIntake.lowEnd,
        unit: "kg/day",
      });
      expect(result.snapshot.dfiUpper).toMatchObject({
        semantics: "maximum",
        value: upstreamDfi.dailyFeedIntake.highEnd,
        unit: "kg/day",
      });
      expect(result.observations.dfi?.basis).toBe("asFed");
      expect(result.observations.dfi?.basisEvidence).toContain("Q1");
    },
  );

  it("never treats a normalized DE concentration as the daily total across the matrix", () => {
    for (const c of CASES) {
      for (const weightKg of WEIGHTS) {
        const result = adaptHorseRequirements({
          statusResult: statusSuccess(c.label),
          weightKg,
        });
        if (result.state !== "complete") {
          // Only valid if the synthetic status success is not resolvable upstream;
          // these labels are all real, so this should not trigger.
          throw new Error(
            `expected complete for ${c.label} @ ${weightKg}, got ${result.state}`,
          );
        }
        expect(result.observations.de?.value).not.toBe(
          result.observations.de?.reportedValue,
        );
        expect(result.snapshot.de?.value).toBeGreaterThan(
          result.observations.de?.reportedValue ?? 0,
        );
      }
    }
  });
});
