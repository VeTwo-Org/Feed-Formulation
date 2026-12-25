//==========================================================================================//
//  Formulation Domain — Phase 03 DFI Adapter Tests                                        //
//  Real percent/kg/day bounds, no rounding/clamping, equal/zero bounds, validation,       //
//  and upstream DFI failure handling.                                                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { dailyFeedIntake } from "../../../calc/consumption";
import type {
  DailyFeedIntakeInput,
  DailyFeedIntakeResult,
} from "../../../calc/consumption";
import type { TraceContext } from "../../../calc/workflow/trace";
import {
  adaptDfi,
  adaptHorseRequirements,
  validateDfiBounds,
} from "../../../calc/formulation/horseRequirements";
import type { FormulationErrorEntry } from "../../../calc/formulation/errors";
import { statusSuccess } from "./helpers";

function dfiResultWith(lowEnd: number, highEnd: number): DailyFeedIntakeResult {
  const real = dailyFeedIntake({
    species: "horse",
    status: "adult_average",
    weightKg: 500,
  });
  return { ...real, dailyFeedIntake: { lowEnd, highEnd, unit: "kg/day" } };
}

function adaptWithDfi(
  dailyFeedIntakeFn: (
    input: DailyFeedIntakeInput,
    traceContext?: TraceContext,
  ) => DailyFeedIntakeResult,
  weightKg = 500,
) {
  return adaptHorseRequirements(
    { statusResult: statusSuccess("adult_average"), weightKg },
    { dailyFeedIntakeFn },
  );
}

// -----------------------------------------------------------------------------
// Real DFI extraction
// -----------------------------------------------------------------------------

describe("DFI adapter — real extraction", () => {
  const result = adaptHorseRequirements({
    statusResult: statusSuccess("adult_average"),
    weightKg: 500,
  });

  it("preserves the percent range and the as-fed kg/day range", () => {
    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.observations.dfi).toMatchObject({
      species: "horse",
      statusId: "adult_average",
      weightKg: 500,
      consumptionRange: { lowEnd: 1.5, highEnd: 2, unit: "%" },
      dailyFeedIntake: { lowEnd: 7.5, highEnd: 10, unit: "kg/day" },
      basis: "asFed",
    });
  });

  it("labels the as-fed basis with Q1 evidence and no DM conversion", () => {
    if (result.state !== "complete") return;
    expect(result.observations.dfi?.basisEvidence).toContain("Q1");
    expect(result.observations.dfi?.basisEvidence).toContain("as-fed");
    expect(result.observations.dfi?.basisEvidence).toContain(
      "no DM conversion",
    );
    expect(result.snapshot.dfiLower).toMatchObject({
      value: 7.5,
      unit: "kg/day",
    });
    expect(result.snapshot.dfiUpper).toMatchObject({
      value: 10,
      unit: "kg/day",
    });
  });

  it("does not relabel DFI as kg DM/day", () => {
    if (result.state !== "complete") return;
    expect(result.observations.dfi?.dailyFeedIntake.unit).toBe("kg/day");
    expect(result.snapshot.dfiLower?.unit).not.toContain("DM");
  });

  it("preserves exact upstream values without rounding (400 kg adult_high)", () => {
    const upstream = dailyFeedIntake({
      species: "horse",
      status: "adult_high",
      weightKg: 400,
    });
    const result = adaptHorseRequirements({
      statusResult: statusSuccess("adult_high"),
      weightKg: 400,
    });

    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.observations.dfi?.dailyFeedIntake.lowEnd).toBe(
      upstream.dailyFeedIntake.lowEnd,
    );
    expect(result.observations.dfi?.dailyFeedIntake.highEnd).toBe(
      upstream.dailyFeedIntake.highEnd,
    );
    // Includes the upstream floating-point artifact; the adapter must not round it.
    expect(result.observations.dfi?.dailyFeedIntake.lowEnd).toBe(
      7.000000000000001,
    );
  });
});

// -----------------------------------------------------------------------------
// Equal and zero bounds
// -----------------------------------------------------------------------------

describe("DFI adapter — equal and zero bounds", () => {
  it("accepts equal bounds", () => {
    const result = adaptWithDfi(() => dfiResultWith(5, 5));
    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.observations.dfi?.dailyFeedIntake.lowEnd).toBe(5);
    expect(result.observations.dfi?.dailyFeedIntake.highEnd).toBe(5);
    expect(result.snapshot.dfiLower).toMatchObject({
      value: 5,
      semantics: "minimum",
    });
    expect(result.snapshot.dfiUpper).toMatchObject({
      value: 5,
      semantics: "maximum",
    });
  });

  it("preserves zero bounds instead of treating them as missing", () => {
    const result = adaptWithDfi(() => dfiResultWith(0, 0));
    expect(result.state).toBe("complete");
    if (result.state !== "complete") return;
    expect(result.observations.dfi?.dailyFeedIntake.lowEnd).toBe(0);
    expect(result.observations.dfi?.dailyFeedIntake.highEnd).toBe(0);
    expect(result.snapshot.dfiLower).not.toEqual({ kind: "missing" });
    expect(result.snapshot.dfiUpper).not.toEqual({ kind: "missing" });
  });
});

// -----------------------------------------------------------------------------
// DFI validation helpers
// -----------------------------------------------------------------------------

describe("DFI adapter — bound validation", () => {
  it("accepts valid and equal bounds", () => {
    expect(validateDfiBounds(7.5, 10)).toBeUndefined();
    expect(validateDfiBounds(5, 5)).toBeUndefined();
    expect(validateDfiBounds(0, 0)).toBeUndefined();
  });

  it("rejects reversed bounds", () => {
    expect(validateDfiBounds(10, 7.5)?.code).toBe("DFI_LOWER_GT_UPPER");
  });

  it("rejects negative bounds", () => {
    expect(validateDfiBounds(-1, 5)?.code).toBe(
      "NEGATIVE_QUANTITY_OR_ANALYSIS",
    );
    expect(validateDfiBounds(5, -1)?.code).toBe(
      "NEGATIVE_QUANTITY_OR_ANALYSIS",
    );
  });

  it("rejects non-finite bounds", () => {
    expect(validateDfiBounds(Number.NaN, 5)?.code).toBe(
      "NON_FINITE_NUMERIC_VALUE",
    );
    expect(validateDfiBounds(5, Number.POSITIVE_INFINITY)?.code).toBe(
      "NON_FINITE_NUMERIC_VALUE",
    );
  });
});

// -----------------------------------------------------------------------------
// Adapter-level DFI failures preserve CP/DE
// -----------------------------------------------------------------------------

describe("DFI adapter — upstream failure preserves partial data", () => {
  it("marks partial when the DFI range is reversed", () => {
    const result = adaptWithDfi(() => dfiResultWith(10, 7.5));
    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.observations.dfi).toBeUndefined();
    expect(result.snapshot.dfiLower).toEqual({ kind: "missing" });
    expect(result.snapshot.dfiUpper).toEqual({ kind: "missing" });
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "DFI_LOWER_GT_UPPER" }),
    );
    expect(result.observations.cp).toBeDefined();
    expect(result.observations.de).toBeDefined();
  });

  it("maps an unsupported upstream status to UNSUPPORTED_HORSE_SCENARIO", () => {
    const result = adaptHorseRequirements(
      { statusResult: statusSuccess("adult_average"), weightKg: 500 },
      {
        dailyFeedIntakeFn: () => {
          throw Object.assign(new Error("unknown status"), {
            code: "HORSE_STATUS_NOT_FOUND",
          });
        },
      },
    );

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.observations.dfi).toBeUndefined();
    expect(result.snapshot.dfiLower).toEqual({ kind: "missing" });
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "UNSUPPORTED_HORSE_SCENARIO" }),
    );
  });

  it("maps a missing total consumption range to MISSING_DFI_LOWER", () => {
    const result = adaptHorseRequirements(
      { statusResult: statusSuccess("adult_average"), weightKg: 500 },
      {
        dailyFeedIntakeFn: () => {
          throw Object.assign(new Error("missing total"), {
            code: "MISSING_TOTAL_CONSUMPTION",
          });
        },
      },
    );

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "MISSING_DFI_LOWER" }),
    );
  });

  it("does not treat an upstream DFI throw as a zero bound", () => {
    const result = adaptHorseRequirements(
      { statusResult: statusSuccess("adult_average"), weightKg: 500 },
      {
        dailyFeedIntakeFn: () => {
          throw Object.assign(new Error("boom"), {
            code: "INVALID_CONSUMPTION_RANGE",
          });
        },
      },
    );

    expect(result.state).toBe("partial");
    if (result.state !== "partial") return;
    expect(result.snapshot.dfiLower).toEqual({ kind: "missing" });
    expect(result.snapshot.dfiUpper).toEqual({ kind: "missing" });
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "DFI_LOWER_GT_UPPER" }),
    );
  });

  it("treats missing lower/upper DFI bounds as MISSING_DFI_LOWER/UPPER", () => {
    const base = dfiResultWith(7.5, 10);
    const cases: Array<
      [keyof DailyFeedIntakeResult["dailyFeedIntake"], string]
    > = [
      ["lowEnd", "MISSING_DFI_LOWER"],
      ["highEnd", "MISSING_DFI_UPPER"],
    ];

    for (const [field, code] of cases) {
      const broken = {
        ...base,
        dailyFeedIntake: { ...base.dailyFeedIntake, [field]: undefined },
      } as unknown as DailyFeedIntakeResult;
      const adapted = adaptDfi(broken, "adult_average", 500, "synthetic");
      expect(adapted.observation).toBeUndefined();
      expect(adapted.diagnostics[0]?.code).toBe(code);

      const viaAdapter = adaptWithDfi(() => broken);
      expect(viaAdapter.state).toBe("partial");
      if (viaAdapter.state !== "partial") return;
      expect(viaAdapter.diagnostics).toContainEqual(
        expect.objectContaining({ code }),
      );
      expect(viaAdapter.observations.dfi).toBeUndefined();
      expect(viaAdapter.snapshot.dfiLower).toEqual({ kind: "missing" });
      expect(viaAdapter.snapshot.dfiUpper).toEqual({ kind: "missing" });
    }
  });
});

// -----------------------------------------------------------------------------
// Pure adaptDfi
// -----------------------------------------------------------------------------

describe("DFI adapter — pure adaptDfi", () => {
  it("returns an observation for valid bounds", () => {
    const adapted = adaptDfi(
      dfiResultWith(1.5, 2.5),
      "adult_average",
      500,
      "synthetic",
    );
    expect(adapted.diagnostics).toHaveLength(0);
    expect(adapted.observation).toBeDefined();
    expect(adapted.observation?.dailyFeedIntake).toEqual({
      lowEnd: 1.5,
      highEnd: 2.5,
      unit: "kg/day",
    });
  });

  it("returns no observation and a diagnostic for invalid bounds", () => {
    const adapted = adaptDfi(
      dfiResultWith(10, 7.5),
      "adult_average",
      500,
      "synthetic",
    );
    expect(adapted.observation).toBeUndefined();
    expect(adapted.diagnostics).toHaveLength(1);
    expect(adapted.diagnostics[0]).toMatchObject({
      code: "DFI_LOWER_GT_UPPER",
      severity: "fatal",
      blocksProgression: true,
    } satisfies Partial<FormulationErrorEntry>);
  });
});
