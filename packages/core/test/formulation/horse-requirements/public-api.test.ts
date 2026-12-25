//==========================================================================================//
//  Formulation Domain — Phase 03 Public API / Type-Level Tests                             //
//==========================================================================================//

import { describe, expect, it, expectTypeOf } from "vitest";

import * as formulation from "../../../calc/formulation";
import type {
  HorseRequirementSnapshot,
  HorseRequirementsAdapterComplete,
  HorseRequirementsAdapterFailed,
  HorseRequirementsAdapterPartial,
  HorseRequirementsAdapterResult,
} from "../../../calc/formulation/types";
import {
  adaptHorseRequirements,
  adaptHorseRequirementsFromStatusInput,
} from "../../../calc/formulation/horseRequirements";
import {
  statusSuccess,
  realRequirementsMap,
  outputWithRequirements,
  cloneEntry,
} from "./helpers";
import type { NutrientRequirementEntry } from "../../../calc/requirements";

function adaptWithMap(
  requirements: ReadonlyMap<string, NutrientRequirementEntry>,
  weightKg = 500,
) {
  return adaptHorseRequirements(
    { statusResult: statusSuccess("adult_average"), weightKg },
    { nutrientRequirementFn: () => outputWithRequirements(requirements) },
  );
}

// -----------------------------------------------------------------------------
// Runtime exports
// -----------------------------------------------------------------------------

describe("Phase 03 public API — runtime exports", () => {
  it("exports the adapter and pure helpers from the barrel", () => {
    expect(typeof formulation.adaptHorseRequirements).toBe("function");
    expect(typeof formulation.adaptHorseRequirementsFromStatusInput).toBe(
      "function",
    );
    expect(typeof formulation.adaptRequirements).toBe("function");
    expect(typeof formulation.adaptRequirementEntry).toBe("function");
    expect(typeof formulation.adaptDfi).toBe("function");
    expect(typeof formulation.selectRequirement).toBe("function");
    expect(typeof formulation.classifyRequirement).toBe("function");
    expect(typeof formulation.validateDfiBounds).toBe("function");
  });

  it("exports the new error codes", () => {
    expect(
      formulation.FormulationErrorCode.AMBIGUOUS_REQUIREMENT_SELECTION,
    ).toBe("AMBIGUOUS_REQUIREMENT_SELECTION");
    expect(formulation.FormulationErrorCode.UPSTREAM_DOMAIN_FAILURE).toBe(
      "UPSTREAM_DOMAIN_FAILURE",
    );
    expect(formulation.FormulationErrorCode.UNRESOLVED_MEASUREMENT_BASIS).toBe(
      "UNRESOLVED_MEASUREMENT_BASIS",
    );
  });

  it("keeps existing Phase 01/02 exports working", () => {
    expect(typeof formulation.classifyFeedCatalog).toBe("function");
    expect(typeof formulation.assertDfiBounds).toBe("function");
    expect(formulation.FormulationErrorCode.MISSING_CP_REQUIREMENT).toBe(
      "MISSING_CP_REQUIREMENT",
    );
  });
});

// -----------------------------------------------------------------------------
// Result shapes
// -----------------------------------------------------------------------------

describe("Phase 03 public API — result shapes", () => {
  it("complete results carry horse, snapshot, and observations", () => {
    const result = adaptHorseRequirements({
      statusResult: statusSuccess("adult_average"),
      weightKg: 500,
    });
    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.horse.species).toBe("horse");
    expect(result.snapshot.cp).not.toEqual({ kind: "missing" });
    expect(result.snapshot.de).not.toEqual({ kind: "missing" });
    expect(result.snapshot.dfiLower).not.toEqual({ kind: "missing" });
    expect(result.snapshot.dfiUpper).not.toEqual({ kind: "missing" });
  });

  it("partial results preserve the horse reference and snapshot", () => {
    const base = realRequirementsMap();
    const cp = base.get("cp")!;
    const map = new Map<string, NutrientRequirementEntry>([
      ...[...base].filter(([k]) => k !== "cp"),
      [
        "cp",
        cloneEntry(cp, {
          sourceValue: 18,
          sourceUnit: "g/kg",
          value: 18,
          unit: "g/kg",
        }),
      ],
    ]);
    const result = adaptWithMap(map);

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.horse.statusId).toBe("adult_average");
    expect(result.snapshot).toBeDefined();
    expect(result.snapshot.cp).toEqual({ kind: "missing" });
    expect(result.snapshot.de).not.toEqual({ kind: "missing" });
  });

  it("failed results may omit the snapshot", () => {
    const result = adaptHorseRequirements({
      statusResult: statusSuccess("adult_average"),
      weightKg: 0,
    });
    expect(result.state).toBe("failed");
    if (result.state !== "failed") return;
    expect(result.snapshot).toBeUndefined();
    expect(result.horse).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// Type-level contract
// -----------------------------------------------------------------------------

describe("Phase 03 public API — type-level contract", () => {
  it("models the discriminated result union", () => {
    expectTypeOf<HorseRequirementsAdapterResult>().toEqualTypeOf<
      | HorseRequirementsAdapterComplete
      | HorseRequirementsAdapterPartial
      | HorseRequirementsAdapterFailed
    >();
  });

  it("requires a snapshot on complete/partial and makes it optional on failed", () => {
    expectTypeOf<
      HorseRequirementsAdapterComplete["snapshot"]
    >().toEqualTypeOf<HorseRequirementSnapshot>();
    expectTypeOf<
      HorseRequirementsAdapterPartial["snapshot"]
    >().toEqualTypeOf<HorseRequirementSnapshot>();
    expectTypeOf<HorseRequirementsAdapterFailed["snapshot"]>().toEqualTypeOf<
      HorseRequirementSnapshot | undefined
    >();
  });

  it("distinguishes partial from complete at the type level", () => {
    expectTypeOf<HorseRequirementsAdapterPartial>().not.toMatchTypeOf<HorseRequirementsAdapterComplete>();
  });

  it("keeps the snapshot bounds as Requirement or explicit Missing", () => {
    const snapshot: HorseRequirementSnapshot = {
      horse: { species: "horse", statusId: "adult_average", weightKg: 500 },
      cp: { semantics: "minimum", value: 630, unit: "g/day" },
      de: { semantics: "minimum", value: 16.7, unit: "Mcal/day" },
      dfiLower: { semantics: "minimum", value: 7.5, unit: "kg/day" },
      dfiUpper: { semantics: "maximum", value: 10, unit: "kg/day" },
    };
    expect(snapshot.cp).toBeDefined();
  });

  it("exports the one-shot raw wrapper", () => {
    expect(typeof adaptHorseRequirementsFromStatusInput).toBe("function");
  });
});
