//==========================================================================================//
//  Formulation Domain — Phase 06 Public API / Type Tests                                   //
//  Exports, discriminated result narrowing, and absence of solver/objective/defaults.       //
//==========================================================================================//

import { describe, expect, it, expectTypeOf } from "vitest";

import {
  normalizeFormulationRequest,
  type FormulationNormalizationResult,
} from "../../../calc/formulation/normalization";
import type { NormalizedFormulationInput } from "../../../calc/formulation/types";
import { assembleRequest, real500Request, syntheticFeedWith } from "./helpers";
import { realHorseResult, selection } from "../request-assembly/helpers";

describe("Phase 06 public API", () => {
  it("exports the normalization entry point", () => {
    expect(typeof normalizeFormulationRequest).toBe("function");
  });

  it("narrows the discriminated result by ok", () => {
    const result = normalizeFormulationRequest(real500Request());
    expectTypeOf(result).toEqualTypeOf<FormulationNormalizationResult>();
    if (result.ok) {
      expectTypeOf(
        result.normalized,
      ).toEqualTypeOf<NormalizedFormulationInput>();
      expect(result.blocking).toEqual([]);
    } else {
      expectTypeOf(result.normalized).toEqualTypeOf<null>();
      expect(result.blocking.length).toBeGreaterThan(0);
    }
  });

  it("returns as-fed output without objective, solver, LP, model, or default keys", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const keys = Object.keys(result.normalized);
    expect(keys).toEqual([
      "horse",
      "quantityBasis",
      "feeds",
      "cpCoefficients",
      "deCoefficients",
      "dfiLower",
      "dfiUpper",
      "cpRequirement",
      "deRequirement",
      "traceability",
    ]);
    for (const key of keys) {
      expect(key.toLowerCase()).not.toMatch(
        /objective|solver|lp|model|cost|default/,
      );
    }
  });

  it("rejects an unsupported objective policy value at validation", () => {
    const base = real500Request();
    const result = normalizeFormulationRequest({
      ...base,
      settings: { objectivePolicy: "undecided" },
    } as never);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.normalized).toBeNull();
    expect(
      result.blocking.some(
        (entry) => entry.code === "UNSUPPORTED_FORMULATION_SETTING",
      ),
    ).toBe(true);
  });

  it("rejects unsupported quantity basis values before normalization", () => {
    const base = real500Request();
    const result = normalizeFormulationRequest({
      ...base,
      settings: { quantityBasis: "undecided" },
    } as never);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some(
        (entry) =>
          entry.code === "UNSUPPORTED_FORMULATION_SETTING" ||
          entry.code === "UNSUPPORTED_QUANTITY_BASIS",
      ),
    ).toBe(true);
    expect(result.normalized).toBeNull();
  });

  it("rejects DM basis with missing DM before producing any coefficients", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ dryMatter: { status: "missing" } }),
          ),
        ],
        { quantityBasis: "kgDMPerDay" },
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.normalized).toBeNull();
    expect(result.blocking.length).toBeGreaterThan(0);
  });
});
