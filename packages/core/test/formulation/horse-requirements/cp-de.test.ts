//==========================================================================================//
//  Formulation Domain — Phase 03 CP/DE Adapter Tests                                      //
//  Real extraction, source/normalized preservation, missing/ambiguous/incompatible data,  //
//  synthetic semantics overrides, and no-zero/missing guarantees.                          //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  adaptHorseRequirements,
  adaptRequirementEntry,
  classifyRequirement,
} from "../../../calc/formulation/horseRequirements";
import { nutrientRequirement } from "../../../calc/requirements";
import type { NutrientRequirementEntry } from "../../../calc/requirements";
import { statusSuccess } from "./helpers";
import {
  cloneEntry,
  failureOutput,
  outputWithRequirements,
  realRequirementsMap,
} from "./helpers";

function adaptWithMap(
  requirements: ReadonlyMap<string, NutrientRequirementEntry>,
  weightKg = 500,
  options: Partial<Parameters<typeof adaptHorseRequirements>[1]> = {},
) {
  return adaptHorseRequirements(
    { statusResult: statusSuccess("adult_average"), weightKg },
    {
      nutrientRequirementFn: () => outputWithRequirements(requirements),
      ...options,
    },
  );
}

function withoutKey(
  requirements: ReadonlyMap<string, NutrientRequirementEntry>,
  key: string,
): Map<string, NutrientRequirementEntry> {
  return new Map([...requirements].filter(([k]) => k !== key));
}

// -----------------------------------------------------------------------------
// Real CP/DE extraction and source preservation
// -----------------------------------------------------------------------------

describe("CP/DE adapter — real extraction", () => {
  const result = adaptHorseRequirements({
    statusResult: statusSuccess("adult_average"),
    weightKg: 500,
  });

  it("extracts CP as the original daily total (630 g/day), not the normalized 0.63 kg", () => {
    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.snapshot.cp).toMatchObject({
      semantics: "minimum",
      value: 630,
      unit: "g/day",
    });
    expect(result.observations.cp).toMatchObject({
      nutrientKey: "cp",
      value: 630,
      unit: "g/day",
      reportedValue: 0.63,
      reportedUnit: "kg",
      sourceValue: 630,
      sourceUnit: "g",
      identity: "cp",
      timeBasis: "dailyTotal",
      semantics: "minimum",
    });
  });

  it("explains CP reporting normalization without recomputing the daily total", () => {
    if (result.state !== "complete") return;
    const cp = result.observations.cp;
    expect(cp.normalization).toContain("630");
    expect(cp.normalization).toContain("g");
    expect(cp.normalization).toContain("0.63");
    expect(cp.semanticEvidence).toContain("Q2");
  });

  it("extracts DE as the original daily total (16.7 Mcal/day), not the normalized Mcal/kg", () => {
    if (result.state !== "complete") return;
    expect(result.snapshot.de).toMatchObject({
      semantics: "minimum",
      value: 16.7,
      unit: "Mcal/day",
    });
    expect(result.observations.de).toMatchObject({
      nutrientKey: "de",
      value: 16.7,
      unit: "Mcal/day",
      reportedValue: 0.0334,
      reportedUnit: "Mcal/kg",
      sourceValue: 16.7,
      sourceUnit: "Mcal/day",
      identity: "de",
      timeBasis: "dailyTotal",
      semantics: "minimum",
    });
  });

  it("does not treat the DE concentration as the daily total", () => {
    if (result.state !== "complete") return;
    const de = result.observations.de;
    expect(de.value).not.toBe(de.reportedValue);
    expect(de.value).toBe(16.7);
    expect(de.reportedValue).toBeCloseTo(0.0334, 4);
    expect(de.normalization).toContain("16.7");
  });

  it("records provenance from the requirements source", () => {
    if (result.state !== "complete") return;
    expect(result.observations.cp?.source).toContain("nutrientRequirement()");
    expect(result.observations.cp?.source).toContain("horse/requirements.json");
    expect(result.snapshot.source).toContain("horse-requirements adapter");
  });

  it("preserves exact values without rounding (400 kg adult_high)", () => {
    const r = adaptHorseRequirements({
      statusResult: statusSuccess("adult_high"),
      weightKg: 400,
    });
    expect(r.state).toBe("complete");
    if (r.state !== "complete") return;
    expect(r.snapshot.cp).toMatchObject({ value: 576, unit: "g/day" });
    expect(r.snapshot.de).toMatchObject({ value: 14.5, unit: "Mcal/day" });
  });
});

// -----------------------------------------------------------------------------
// Missing / ambiguous / incompatible CP/DE
// -----------------------------------------------------------------------------

describe("CP/DE adapter — missing and ambiguous data", () => {
  it("marks CP missing and preserves DE (partial)", () => {
    const requirements = withoutKey(realRequirementsMap(), "cp");
    const result = adaptWithMap(requirements);

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.snapshot.cp).toEqual({ kind: "missing" });
    expect(result.snapshot.de).toMatchObject({ value: 16.7, unit: "Mcal/day" });
    expect(result.observations.cp).toBeUndefined();
    expect(result.observations.de).toBeDefined();
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: "MISSING_CP_REQUIREMENT",
        blocksProgression: true,
      }),
    );
  });

  it("marks DE missing and preserves CP (partial)", () => {
    const requirements = withoutKey(realRequirementsMap(), "de");
    const result = adaptWithMap(requirements);

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.snapshot.de).toEqual({ kind: "missing" });
    expect(result.snapshot.cp).toMatchObject({ value: 630, unit: "g/day" });
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: "MISSING_DE_REQUIREMENT",
        blocksProgression: true,
      }),
    );
  });

  it("reports ambiguous requirement selection when multiple identity matches exist", () => {
    const base = realRequirementsMap();
    const cpEntry = base.get("cp")!;
    const ambiguous = new Map<string, NutrientRequirementEntry>([
      ...withoutKey(base, "cp"),
      ["cp_alt_1", cloneEntry(cpEntry, { key: "cp_alt_1" })],
      ["cp_alt_2", cloneEntry(cpEntry, { key: "cp_alt_2" })],
    ]);
    const result = adaptWithMap(ambiguous);

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.observations.cp).toBeUndefined();
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "AMBIGUOUS_REQUIREMENT_SELECTION" }),
    );
  });

  it("uses a unique non-canonical identity match with a warning", () => {
    const base = realRequirementsMap();
    const cpEntry = base.get("cp")!;
    const nonCanonical = new Map<string, NutrientRequirementEntry>([
      ...withoutKey(base, "cp"),
      ["protein", cloneEntry(cpEntry, { key: "protein" })],
    ]);
    const result = adaptWithMap(nonCanonical);

    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.observations.cp?.value).toBe(630);
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: "NON_CANONICAL_REQUIREMENT_KEY",
        severity: "warning",
      }),
    );
  });

  it("rejects a concentration source unit as a daily total", () => {
    const base = realRequirementsMap();
    const cpEntry = base.get("cp")!;
    const incompatible = new Map<string, NutrientRequirementEntry>([
      ...withoutKey(base, "cp"),
      [
        "cp",
        cloneEntry(cpEntry, {
          sourceValue: 18,
          sourceUnit: "g/kg",
          value: 18,
          unit: "g/kg",
        }),
      ],
    ]);
    const result = adaptWithMap(incompatible);

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.observations.cp).toBeUndefined();
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "INCOMPATIBLE_UNIT_CONVERSION" }),
    );
  });

  it("rejects negative and non-finite daily totals without zero-filling", () => {
    const base = realRequirementsMap();
    const cpEntry = base.get("cp")!;

    for (const sourceValue of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const requirements = new Map<string, NutrientRequirementEntry>([
        ...withoutKey(base, "cp"),
        ["cp", cloneEntry(cpEntry, { sourceValue, value: sourceValue })],
      ]);
      const result = adaptWithMap(requirements);
      expect(result.state).toBe("partial");
      if (result.state !== "partial") return;
      expect(result.observations.cp).toBeUndefined();
      expect(result.diagnostics).toContainEqual(
        expect.objectContaining({ code: "NON_FINITE_NUMERIC_VALUE" }),
      );
    }
  });

  it("resolves measurement basis when no source is declared and the reported unit is not daily", () => {
    const base = realRequirementsMap();
    const cpEntry = base.get("cp")!;
    const noSource = new Map<string, NutrientRequirementEntry>([
      ...withoutKey(base, "cp"),
      [
        "cp",
        cloneEntry(cpEntry, {
          sourceValue: undefined,
          sourceUnit: undefined,
          value: 18,
          unit: "g/kg",
        }),
      ],
    ]);
    const result = adaptWithMap(noSource);

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.observations.cp).toBeUndefined();
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "UNRESOLVED_MEASUREMENT_BASIS" }),
    );
  });

  it("maps an upstream ok:false result to a structured upstream diagnostic", () => {
    const result = adaptHorseRequirements(
      { statusResult: statusSuccess("adult_average"), weightKg: 500 },
      {
        nutrientRequirementFn: () =>
          failureOutput("STATUS_NOT_FOUND", "status missing"),
      },
    );

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.observations.dfi).toBeDefined();
    expect(result.observations.cp).toBeUndefined();
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "UPSTREAM_DOMAIN_FAILURE" }),
    );
  });
});

// -----------------------------------------------------------------------------
// Missing vs zero
// -----------------------------------------------------------------------------

describe("CP/DE adapter — missing is not zero", () => {
  it("preserves an explicit zero CP value as present", () => {
    const base = realRequirementsMap();
    const cpEntry = base.get("cp")!;
    const withZero = new Map<string, NutrientRequirementEntry>([
      ...withoutKey(base, "cp"),
      ["cp", cloneEntry(cpEntry, { sourceValue: 0, value: 0, unit: "g/day" })],
    ]);
    const result = adaptWithMap(withZero);

    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.observations.cp?.value).toBe(0);
    expect(result.snapshot.cp).toMatchObject({ value: 0, unit: "g/day" });
    expect(result.snapshot.cp).not.toEqual({ kind: "missing" });
  });

  it("does not map other protein fields to CP", () => {
    const base = realRequirementsMap();
    const lys = base.get("lys")!;
    const onlyOtherProtein = new Map<string, NutrientRequirementEntry>([
      ["lys", lys],
    ]);
    const result = adaptWithMap(onlyOtherProtein);

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.observations.cp).toBeUndefined();
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "MISSING_CP_REQUIREMENT" }),
    );
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "MISSING_DE_REQUIREMENT" }),
    );
  });

  it("is partial when only DFI is available and CP/DE are missing", () => {
    const result = adaptWithMap(new Map());
    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.observations.cp).toBeUndefined();
    expect(result.observations.de).toBeUndefined();
    expect(result.observations.dfi).toBeDefined();
    expect(result.snapshot.cp).toEqual({ kind: "missing" });
    expect(result.snapshot.de).toEqual({ kind: "missing" });
  });

  it("fails with no snapshot when nothing usable is available", () => {
    const result = adaptHorseRequirements(
      { statusResult: statusSuccess("adult_average"), weightKg: 500 },
      {
        nutrientRequirementFn: () => outputWithRequirements(new Map()),
        dailyFeedIntakeFn: () => {
          throw Object.assign(new Error("boom"), {
            code: "INVALID_CONSUMPTION_RANGE",
          });
        },
      },
    );

    expect(result.state).toBe("failed");
    if (result.state !== "failed") return;
    expect(result.snapshot).toBeUndefined();
    expect(result.observations.cp).toBeUndefined();
    expect(result.observations.de).toBeUndefined();
    expect(result.observations.dfi).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// Synthetic semantics overrides (test-only)
// -----------------------------------------------------------------------------

describe("CP/DE adapter — synthetic semantics overrides", () => {
  it.each(["target" as const, "range" as const, "maximum" as const])(
    "preserves the synthetic %s semantics for CP",
    (semantics) => {
      const result = adaptHorseRequirements(
        { statusResult: statusSuccess("adult_average"), weightKg: 500 },
        { syntheticSemanticsOverride: { cp: semantics } },
      );

      expect(result.state).toBe("complete");
      if (result.state !== "complete") return;
      expect(result.snapshot.cp?.semantics).toBe(semantics);
      expect(result.observations.cp?.semantics).toBe(semantics);
      expect(result.observations.cp?.semanticEvidence).toContain(
        "Synthetic fixture",
      );
    },
  );

  it("classifies unknown semantics as unresolved instead of guessing", () => {
    const classified = classifyRequirement("bogus", "cp");
    expect(classified.semantics).toBe("unresolved");
    expect(classified.evidence).toContain("Unrecognized semantics");
  });

  it("rejects an unrecognized override with UNKNOWN_REQUIREMENT_SEMANTICS", () => {
    const result = adaptRequirementEntry(
      realRequirementsMap().get("cp")!,
      "cp",
      { semanticsOverride: "bogus" as never, sourceLabel: "synthetic" },
    );
    expect("diagnostic" in result).toBe(true);
    if ("diagnostic" in result) {
      expect(result.diagnostic.code).toBe("UNKNOWN_REQUIREMENT_SEMANTICS");
    }
  });
});

// -----------------------------------------------------------------------------
// Pure entry adaptation
// -----------------------------------------------------------------------------

describe("CP/DE adapter — pure entry adaptation", () => {
  it("falls back to a reported daily-total unit when source fields are absent", () => {
    const base = realRequirementsMap();
    const deEntry = base.get("de")!;
    const adapted = adaptRequirementEntry(
      cloneEntry(deEntry, {
        sourceValue: undefined,
        sourceUnit: undefined,
        value: 16.7,
        unit: "Mcal/day",
      }),
      "de",
      { sourceLabel: "synthetic" },
    );
    expect("observation" in adapted).toBe(true);
    if ("observation" in adapted) {
      expect(adapted.observation.value).toBe(16.7);
      expect(adapted.observation.unit).toBe("Mcal/day");
      expect(adapted.observation.timeBasis).toBe("dailyTotal");
    }
  });
});
