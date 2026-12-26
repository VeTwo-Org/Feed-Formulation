import { describe, expect, it } from "vitest";
import { Quantity } from "@vetwo/units";

import { adaptHorseRequirements } from "../../../calc/formulation/horseRequirements";
import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import { validateFormulationRequest } from "../../../calc/formulation/validation";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { generateNutrientCoefficients } from "../../../calc/formulation/coefficients";
import { generateDecisionVariables } from "../../../calc/formulation/decisionVariables";
import { buildDailyFeedIntakeConstraint } from "../../../calc/formulation/dfiConstraint";
import { buildHorseNutrientConstraints } from "../../../calc/formulation/nutrientConstraints";
import { nutrientRequirement } from "../../../calc/requirements";
import { resolveHorseStatus } from "../request-assembly/helpers";
import { realClassifiedFeed, selection } from "../request-assembly/helpers";
import type { NutrientRequirementEntry } from "../../../calc/requirements/types";
import { real500Request } from "../normalization/helpers";

function buildFullPipeline(request: ReturnType<typeof real500Request>) {
  const validation = validateFormulationRequest(request);
  expect(validation.ok).toBe(true);
  if (!validation.ok) return null;

  const normalizedResult = normalizeFormulationRequest(request);
  expect(normalizedResult.ok).toBe(true);
  if (!normalizedResult.ok) return null;

  const coefficients = generateNutrientCoefficients(
    normalizedResult.normalized,
  );
  expect(coefficients.ok).toBe(true);
  if (!coefficients.ok) return null;

  const variables = generateDecisionVariables(coefficients);
  expect(variables.ok).toBe(true);
  if (!variables.ok) return null;

  const dfi = buildDailyFeedIntakeConstraint({
    variables: variables.variables,
    dfiLower: normalizedResult.normalized.dfiLower,
    dfiUpper: normalizedResult.normalized.dfiUpper,
  });
  expect(dfi.ok).toBe(true);
  if (!dfi.ok) return null;

  const phase10 = buildHorseNutrientConstraints({
    normalized: normalizedResult.normalized,
    coefficients,
    variables,
  });

  return {
    validation,
    normalized: normalizedResult.normalized,
    coefficients,
    variables,
    dfi,
    phase10,
  };
}

describe("Phase 10 integration — real formulation pipeline", () => {
  it("constructs CP/DE after Phase 09 without changing DFI", async () => {
    const request = (await import("../normalization/helpers")).real500Request();
    const pipeline = buildFullPipeline(request);
    expect(pipeline).not.toBeNull();
    if (pipeline === null) return;

    expect(pipeline.dfi.constraint.id).toBe("dfi-total");
    expect(pipeline.dfi.constraint.lowerBound).toBe(7.5);
    expect(pipeline.dfi.constraint.upperBound).toBe(10);

    expect(pipeline.phase10.ok).toBe(true);
    if (!pipeline.phase10.ok) return;

    const { cp, de } = pipeline.phase10.constraints;
    expect(cp.bounds.lower).toBe(630);
    expect(cp.bounds.upper).toBeNull();
    expect(de.bounds.lower).toBe(16.7);
    expect(de.bounds.upper).toBeNull();
    expect(cp.terms).toHaveLength(3);
    expect(de.terms).toHaveLength(3);
    expect(cp.provenance.requirement.value).toBe(630);
    expect(de.provenance.requirement.value).toBe(16.7);

    expect(pipeline.validation.metadata.completeness).toBe("complete");
    expect(pipeline.normalized.quantityBasis).toBe("kgAsFedPerDay");
    expect(pipeline.coefficients.quantityBasis).toBe("kgAsFedPerDay");
    expect(pipeline.variables.quantityBasis).toBe("kgAsFedPerDay");
  });

  it("leaves the Phase 09 DFI constraint unchanged by Phase 10", () => {
    const request = real500Request();
    const pipeline = buildFullPipeline(request);
    expect(pipeline).not.toBeNull();
    if (pipeline === null) return;

    const before = structuredClone(pipeline.dfi.constraint);
    const again = buildHorseNutrientConstraints({
      normalized: pipeline.normalized,
      coefficients: pipeline.coefficients,
      variables: pipeline.variables,
    });
    expect(again.ok).toBe(true);
    if (!again.ok) return;
    expect(again.constraints.cp).toEqual(pipeline.phase10.constraints.cp);
    expect(again.constraints.de).toEqual(pipeline.phase10.constraints.de);
    expect(structuredClone(pipeline.dfi.constraint)).toEqual(before);
  });

  it("blocks the pipeline when DE is supplied as a concentration", () => {
    const status = resolveHorseStatus(500);
    const base = nutrientRequirement({
      species: "horse",
      status: status.statusId,
      weightKg: 500,
    });
    if (!base.ok) throw new Error("base requirements unavailable");
    const deEntry = base.result.requirements.get("de");
    if (deEntry === undefined) throw new Error("missing DE entry");

    const concentrationEntry: NutrientRequirementEntry = {
      ...deEntry,
      sourceValue: deEntry.value,
      sourceUnit: "Mcal/kg",
      value: deEntry.value,
      unit: "Mcal/kg",
      quantity: Quantity.of(deEntry.value, "Mcal/kg"),
    };
    const modified = new Map(base.result.requirements);
    modified.set("de", concentrationEntry);

    const ambiguousHorse = adaptHorseRequirements(
      { statusResult: status, weightKg: 500 },
      {
        nutrientRequirementFn: () => ({
          ok: true,
          result: { ...base.result, requirements: modified },
        }),
      },
    );
    expect(ambiguousHorse.state).toBe("partial");

    const assembled = assembleFormulationRequest({
      identity: { id: "req-de-ambiguity", schemaVersion: "1.0" },
      horse: ambiguousHorse,
      selectedFeeds: [
        selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
        selection("item-1", realClassifiedFeed("oats_grain")),
        selection("item-2", realClassifiedFeed("limestone")),
      ],
    });
    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;

    const validation = validateFormulationRequest(assembled.request);
    expect(validation.ok).toBe(false);

    const normalized = normalizeFormulationRequest(assembled.request);
    expect(normalized.ok).toBe(false);
    expect(
      normalized.diagnostics.some(
        (entry) => entry.code === "UNRESOLVED_DE_REQUIREMENT",
      ),
    ).toBe(true);
  });
});
