//==========================================================================================//
//  Formulation Domain — Phase 03 Adapter Status Integration Tests                         //
//  Pre-resolved status input, one-shot raw wrapper, invalid weights, determinism,         //
//  immutability, and status passthrough.                                                   //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { resolveAnimalStatus } from "../../../calc/animal-status";
import { dailyFeedIntake } from "../../../calc/consumption";
import { nutrientRequirement } from "../../../calc/requirements";
import {
  adaptHorseRequirements,
  adaptHorseRequirementsFromStatusInput,
} from "../../../calc/formulation/horseRequirements";
import type { HorseRequirementsAdapterResult } from "../../../calc/formulation/types";
import { statusSuccess } from "./helpers";

function horseStatus(input: Record<string, unknown>) {
  return resolveAnimalStatus({ species: "horse", season: "summer", ...input });
}

// -----------------------------------------------------------------------------
// Pre-resolved status input (default path: no re-resolution)
// -----------------------------------------------------------------------------

describe("adapter status integration — pre-resolved input", () => {
  it("adapts a real resolved status into a complete snapshot", () => {
    const status = horseStatus({
      weightKg: 500,
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "average",
    });
    expect(status.success).toBe(true);
    if (!status.success) return;

    const result = adaptHorseRequirements({
      statusResult: status,
      weightKg: 500,
    });

    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.horse).toEqual({
      species: "horse",
      statusId: "adult_average",
      weightKg: 500,
      source: "resolveAnimalStatus()",
    });
    expect(result.snapshot.cp).toMatchObject({
      semantics: "minimum",
      value: 630,
      unit: "g/day",
    });
    expect(result.snapshot.de).toMatchObject({
      semantics: "minimum",
      value: 16.7,
      unit: "Mcal/day",
    });
    expect(result.snapshot.dfiLower).toMatchObject({
      semantics: "minimum",
      value: 7.5,
      unit: "kg/day",
    });
    expect(result.snapshot.dfiUpper).toMatchObject({
      semantics: "maximum",
      value: 10,
      unit: "kg/day",
    });
    expect(result.diagnostics).toHaveLength(0);
  });

  it("accepts a minimal status success object without raw horse fields", () => {
    const result = adaptHorseRequirements({
      statusResult: statusSuccess("adult_average"),
      weightKg: 500,
    });
    expect(result.state).toBe("complete");
  });

  it("passes the supplied statusId and weightKg to both upstream calls", () => {
    const calls: Array<{ status: string; weightKg: number }> = [];
    const result = adaptHorseRequirements(
      { statusResult: statusSuccess("working_light"), weightKg: 400 },
      {
        nutrientRequirementFn: (input) => {
          calls.push({ status: input.status, weightKg: input.weightKg });
          return nutrientRequirement(input);
        },
        dailyFeedIntakeFn: (input) => {
          calls.push({ status: input.status, weightKg: input.weightKg });
          return dailyFeedIntake(input);
        },
      },
    );

    expect(result.state).toBe("complete");
    expect(calls).toHaveLength(2);
    for (const call of calls) {
      expect(call.status).toBe("working_light");
      expect(call.weightKg).toBe(400);
    }
  });

  it("is deterministic across repeated calls", () => {
    const status = horseStatus({
      weightKg: 500,
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "average",
    });
    if (!status.success) throw new Error("status resolution failed");

    const first = adaptHorseRequirements({
      statusResult: status,
      weightKg: 500,
    });
    const second = adaptHorseRequirements({
      statusResult: status,
      weightKg: 500,
    });

    expect(first).toEqual(second);
  });

  it("returns a frozen result that cannot be mutated", () => {
    const result = adaptHorseRequirements({
      statusResult: statusSuccess("adult_average"),
      weightKg: 500,
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(() => {
      (result as { state: string }).state = "failed";
    }).toThrow();
  });
});

// -----------------------------------------------------------------------------
// One-shot raw wrapper
// -----------------------------------------------------------------------------

describe("adapter status integration — raw input wrapper", () => {
  it("resolves once and delegates to the adapter", () => {
    const calls: string[] = [];
    const result = adaptHorseRequirementsFromStatusInput(
      {
        species: "horse",
        season: "summer",
        weightKg: 400,
        ageInMonths: 60,
        sex: "gelding",
        productionCategory: "worker",
        workIntensity: "moderate",
      },
      {
        nutrientRequirementFn: (input) => {
          calls.push(`req:${input.status}`);
          return nutrientRequirement(input);
        },
        dailyFeedIntakeFn: (input) => {
          calls.push(`dfi:${input.status}`);
          return dailyFeedIntake(input);
        },
      },
    );

    expect(result.state).toBe("complete");
    expect(calls).toEqual(["req:working_moderate", "dfi:working_moderate"]);
  });

  it("matches the pre-resolved adapter result", () => {
    const raw = adaptHorseRequirementsFromStatusInput({
      species: "horse",
      season: "summer",
      weightKg: 500,
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "high",
    });
    const status = horseStatus({
      weightKg: 500,
      ageInMonths: 60,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "high",
    });
    if (!status.success) throw new Error("status resolution failed");
    const preResolved = adaptHorseRequirements({
      statusResult: status,
      weightKg: 500,
    });

    expect(raw.state).toBe("complete");
    expect(preResolved.state).toBe("complete");
    if (raw.state !== "complete" || preResolved.state !== "complete") return;
    expect(raw.snapshot).toEqual(preResolved.snapshot);
  });

  it("fails with UPSTREAM_STATUS_FAILURE when status resolution fails", () => {
    const result = adaptHorseRequirementsFromStatusInput({
      species: "horse",
      season: "summer",
      weightKg: 500,
      ageInMonths: 2,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "average",
    } as never);

    expect(result.state).toBe("failed");
    if (result.state !== "failed") return;
    expect(result.snapshot).toBeUndefined();
    expect(result.diagnostics.length).toBeGreaterThan(0);
    expect(result.diagnostics[0]?.code).toBe("UPSTREAM_STATUS_FAILURE");
  });
});

// -----------------------------------------------------------------------------
// Invalid body weight
// -----------------------------------------------------------------------------

describe("adapter status integration — invalid body weight", () => {
  it.each([
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ])("fails for non-positive/non-finite weight (%s)", (weightKg) => {
    const result = adaptHorseRequirements({
      statusResult: statusSuccess("adult_average"),
      weightKg,
    });

    expect(result.state).toBe("failed");
    if (result.state !== "failed") return;
    expect(result.snapshot).toBeUndefined();
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: "INVALID_REQUIREMENT_VALUE",
        fieldPath: "weightKg",
        blocksProgression: true,
      }),
    );
  });
});

// -----------------------------------------------------------------------------
// Result shape / discriminated union
// -----------------------------------------------------------------------------

describe("adapter result shape", () => {
  it("complete results expose horse, snapshot, observations, and empty diagnostics", () => {
    const result = adaptHorseRequirements({
      statusResult: statusSuccess("adult_average"),
      weightKg: 500,
    });
    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.horse.statusId).toBe("adult_average");
    expect(result.snapshot.horse.statusId).toBe("adult_average");
    expect(result.observations.cp).toBeDefined();
    expect(result.observations.de).toBeDefined();
    expect(result.observations.dfi).toBeDefined();
    expect(result.diagnostics).toHaveLength(0);
  });

  it("partial results keep the horse reference and snapshot", () => {
    const result: HorseRequirementsAdapterResult = adaptHorseRequirements({
      statusResult: statusSuccess("adult_average"),
      weightKg: 500,
    });
    expect(result.state).toBe("complete");
    if (result.state === "failed") throw new Error("expected complete");
    expect(result.horse).toBeDefined();
    expect(result.snapshot).toBeDefined();
  });
});
