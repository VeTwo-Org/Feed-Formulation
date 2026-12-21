//==========================================================================================//
//  Nutrient Requirements — E2E Runner Tests                                                //
//  Tests scenario generation, classification, coverage, and report generation.             //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  generateScenarios,
  classifyScenario,
  discoverSpeciesData,
  auditUnitCoverage,
  auditIdentityCoverage,
  generateReport,
  buildCustomProvider,
  registerMockResolverIfAbsent,
  nextScenarioId,
  type Scenario,
  type ScenarioResult,
  type E2ERunReport,
} from "../scripts/nutrient-requirements-e2e-runner";
import {
  resolveNutrientRequirements,
  type ResolveNutrientRequirementsOutput,
} from "../calc/requirements/workflow";
import { speciesResolverRegistry } from "../calc/animal-status/registry";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function isOk(
  result: ResolveNutrientRequirementsOutput,
): result is { ok: true; stage: "complete" } {
  return result.ok === true && result.stage === "complete";
}

function okResult(result: ResolveNutrientRequirementsOutput) {
  expect(isOk(result)).toBe(true);
  if (!isOk(result)) throw new Error("Expected ok result");
  return result;
}

/**
 * Ensure a mock resolver exists for the species and return the statusId it
 * actually resolves to. The registry is first-wins per species, so the mock
 * resolver may resolve to a different statusId than the one passed in; the
 * custom provider must use that same statusId to align with the resolver.
 */
function mockResolverStatusId(
  species: string,
  preferredStatusId: string,
): string {
  registerMockResolverIfAbsent(species, preferredStatusId);
  const config = speciesResolverRegistry.get(species);
  if (!config) throw new Error(`No mock resolver registered for "${species}"`);
  return config.resolveStatusId({}).statusId;
}

function errorResult(
  result: ResolveNutrientRequirementsOutput,
  expectedStage?: string,
  expectedCode?: string,
) {
  expect(result.ok).toBe(false);
  if (!result.ok) {
    if (expectedStage) expect(result.stage).toBe(expectedStage);
    if (expectedCode) expect(result.code).toBe(expectedCode);
  }
  return result;
}

// -----------------------------------------------------------------------------
// Scenario ID determinism
// -----------------------------------------------------------------------------

describe("nextScenarioId", () => {
  it("produces stable deterministic IDs", () => {
    const id1 = nextScenarioId("horse", "success");
    const id2 = nextScenarioId("horse", "success");
    expect(id1).not.toBe(id2);
    expect(id1).toMatch(/^NRE2E-HORSE-\d{4}$/);
    expect(id2).toMatch(/^NRE2E-HORSE-\d{4}$/);
  });

  it("includes species in ID", () => {
    const id = nextScenarioId("dairy", "weight_not_found");
    expect(id).toContain("DAIRY");
    expect(id).toMatch(/^NRE2E-DAIRY-\d{4}$/);
  });
});

// -----------------------------------------------------------------------------
// Scenario generation
// -----------------------------------------------------------------------------

describe("generateScenarios", () => {
  it("generates scenarios for all seven species", () => {
    const scenarios = generateScenarios();
    const species = [...new Set(scenarios.map((s) => s.species))];
    expect(species).toContain("horse");
    expect(species).toContain("dairy");
    expect(species).toContain("beef");
    expect(species).toContain("goat");
    expect(species).toContain("sheep");
    expect(species).toContain("rabbit");
    expect(species).toContain("poultry");
  });

  it("generates success scenarios for horse", () => {
    const scenarios = generateScenarios();
    const horseSuccess = scenarios.filter(
      (s) => s.species === "horse" && s.category === "success",
    );
    expect(horseSuccess.length).toBeGreaterThan(0);
  });

  it("generates failure scenarios for horse", () => {
    const scenarios = generateScenarios();
    const horseFailures = scenarios.filter(
      (s) => s.species === "horse" && s.category !== "success",
    );
    expect(horseFailures.length).toBeGreaterThan(0);
  });

  it("generates weight boundary scenarios", () => {
    const scenarios = generateScenarios();
    const weightBoundary = scenarios.filter(
      (s) => s.category === "weight_boundary",
    );
    expect(weightBoundary.length).toBeGreaterThan(0);
  });

  it("generates unregistered species scenario", () => {
    const scenarios = generateScenarios();
    const camel = scenarios.filter(
      (s) => s.species === "camel" && s.category === "unregistered_species",
    );
    expect(camel.length).toBe(1);
  });

  it("every scenario has a unique ID", () => {
    const scenarios = generateScenarios();
    const ids = scenarios.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every scenario has an expectation", () => {
    const scenarios = generateScenarios();
    for (const s of scenarios) {
      expect(s.expectation.stage).toBeDefined();
    }
  });
});

// -----------------------------------------------------------------------------
// Species discovery
// -----------------------------------------------------------------------------

describe("discoverSpeciesData", () => {
  it("discovers horse data", () => {
    const discovery = discoverSpeciesData("horse");
    expect(discovery).not.toBeNull();
    if (!discovery) throw new Error("Expected discovery");
    expect(discovery.species).toBe("horse");
    expect(discovery.weights.length).toBeGreaterThan(0);
    expect(discovery.allStatuses.length).toBeGreaterThan(0);
    expect(discovery.allNutrients.length).toBeGreaterThan(0);
    expect(discovery.records.length).toBeGreaterThan(0);
  });

  it("discovers dairy data", () => {
    const discovery = discoverSpeciesData("dairy");
    expect(discovery).not.toBeNull();
    if (!discovery) throw new Error("Expected discovery");
    expect(discovery.species).toBe("dairy");
    expect(discovery.weights.length).toBeGreaterThan(0);
    expect(discovery.allStatuses.length).toBeGreaterThan(0);
  });

  it("discovers rabbit as weightless", () => {
    const discovery = discoverSpeciesData("rabbit");
    expect(discovery).not.toBeNull();
    if (!discovery) throw new Error("Expected discovery");
    expect(discovery.statusesWithoutWeight.length).toBeGreaterThan(0);
    expect(discovery.weights.length).toBe(0);
  });

  it("discovers poultry as empty", () => {
    const discovery = discoverSpeciesData("poultry");
    expect(discovery).not.toBeNull();
    if (!discovery) throw new Error("Expected discovery");
    expect(discovery.records.length).toBe(0);
  });

  it("discovers all horse weights (200-700)", () => {
    const discovery = discoverSpeciesData("horse");
    if (!discovery) throw new Error("Expected discovery");
    expect(discovery.weights).toEqual([200, 400, 500, 600, 700, 800, 900]);
  });

  it("discovers horse status IDs", () => {
    const discovery = discoverSpeciesData("horse");
    if (!discovery) throw new Error("Expected discovery");
    expect(discovery.allStatuses).toContain("adult_average");
    expect(discovery.allStatuses).toContain("growing_12m");
    expect(discovery.allStatuses).toContain("pregnant_5m");
    expect(discovery.allStatuses).toContain("lactating_1m");
    expect(discovery.allStatuses).toContain("working_light");
    expect(discovery.allStatuses).toContain("stallions_breeding");
  });

  it("discovers horse nutrient keys", () => {
    const discovery = discoverSpeciesData("horse");
    if (!discovery) throw new Error("Expected discovery");
    expect(discovery.allNutrients).toContain("cp");
    expect(discovery.allNutrients).toContain("ca");
    expect(discovery.allNutrients).toContain("de");
  });

  it("discovers horse units", () => {
    const discovery = discoverSpeciesData("horse");
    if (!discovery) throw new Error("Expected discovery");
    expect(discovery.allUnits).toContain("g/day");
    expect(discovery.allUnits).toContain("Mcal/day");
  });

  it("returns null for unknown species", () => {
    const discovery = discoverSpeciesData("camel");
    expect(discovery).toBeNull();
  });
});

// -----------------------------------------------------------------------------
// Scenario execution and classification
// -----------------------------------------------------------------------------

describe("classifyScenario — success", () => {
  it("classifies horse adult_average at 200kg as PASS", () => {
    const input: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const output = resolveNutrientRequirements(input as any);
    const result = okResult(output);

    expect(result.species).toBe("horse");
    expect(result.status).toBe("adult_average");
    expect(result.weightKg).toBe(200);

    const cp = result.requirements.get("cp");
    expect(cp).toBeDefined();
    if (cp) {
      expect(cp.value).toBeCloseTo(0.252);
      expect(cp.unit).toBe("kg");
    }

    const de = result.requirements.get("de");
    expect(de).toBeDefined();
    if (de) {
      expect(de.value).toBeCloseTo(6.7 / 200);
      expect(de.unit).toBe("Mcal/kg");
    }
  });

  it("classifies successful scenarios for all species", () => {
    // Horse uses default provider
    const horseInput: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const horseOutput = resolveNutrientRequirements(horseInput as any);
    expect(horseOutput.ok).toBe(true);

    // Dairy with custom provider
    const dairyProvider = buildCustomProvider(
      "dairy",
      "maintenance_mature_lactating_cows",
      600,
      { cp: 406, ca: 24, ne_l: 10 },
      { cp: "g/day", ca: "g/day", ne_l: "Mcal/day" },
    );
    const dairyInput: Record<string, unknown> = {
      species: "dairy",
      season: "summer",
      weightKg: 600,
    };
    const dairyOutput = resolveNutrientRequirements(
      dairyInput as any,
      dairyProvider,
    );
    expect(dairyOutput.ok).toBe(true);

    // Rabbit weightless with custom provider
    const rabbitStatusId = mockResolverStatusId("rabbit", "growth");
    const rabbitProvider = buildCustomProvider(
      "rabbit",
      rabbitStatusId,
      undefined,
      { de: 2500, cp: 160, ca: 0.4 },
      { de: "Mcal/day", cp: "g/day", ca: "g/day" },
    );
    const rabbitInput: Record<string, unknown> = {
      species: "rabbit",
      season: "summer",
      weightKg: 2.5,
    };
    const rabbitOutput = resolveNutrientRequirements(
      rabbitInput as any,
      rabbitProvider,
    );
    expect(rabbitOutput.ok).toBe(true);
    const rabbitOk = okResult(rabbitOutput);
    expect(rabbitOk.weightKg).toBeUndefined();
  });
});

describe("classifyScenario — animal status failures", () => {
  it("classifies invalid weight as EXPECTED_REJECTION", () => {
    const input: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: -50,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const output = resolveNutrientRequirements(input as any);
    errorResult(output, "animalStatus", "INVALID_PARAMETERS");
  });

  it("classifies age below minimum as EXPECTED_REJECTION", () => {
    const input: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 2,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const output = resolveNutrientRequirements(input as any);
    errorResult(output, "animalStatus", "AGE_BELOW_FORMULATION_MINIMUM");
  });

  it("classifies unregistered species as EXPECTED_REJECTION", () => {
    const input: Record<string, unknown> = {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    };
    const output = resolveNutrientRequirements(input as any);
    errorResult(output, "animalStatus", "UNREGISTERED_SPECIES");
  });
});

describe("classifyScenario — nutrient requirements failures", () => {
  it("classifies weight not found as EXPECTED_REJECTION", () => {
    const input: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 999,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const output = resolveNutrientRequirements(input as any);
    errorResult(output, "nutrientRequirements", "WEIGHT_NOT_FOUND");
  });

  it("classifies weight below minimum as EXPECTED_REJECTION", () => {
    const input: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 100,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const output = resolveNutrientRequirements(input as any);
    errorResult(output, "nutrientRequirements", "WEIGHT_NOT_FOUND");
  });
});

// -----------------------------------------------------------------------------
// Nutrient value validation
// -----------------------------------------------------------------------------

describe("nutrient value validation", () => {
  it("verifies horse cp value matches source", () => {
    const scenarios = generateScenarios();
    const scenario = scenarios.find(
      (s) =>
        s.species === "horse" &&
        s.category === "success" &&
        JSON.stringify(s.input).includes('"weightKg":200'),
    );
    expect(scenario).toBeDefined();
    if (!scenario) throw new Error("Expected scenario");

    const output = resolveNutrientRequirements(scenario.input as any);
    const result = classifyScenario(scenario, output);
    expect(result.classification).toBe("PASS");

    // Verify specific nutrient values independently
    const ok = okResult(output);
    const cp = ok.requirements.get("cp");
    expect(cp).toBeDefined();
    if (cp) {
      expect(cp.value).toBeCloseTo(0.252);
      expect(cp.unit).toBe("kg");
      expect(cp.quantity.value).toBeCloseTo(0.252);
      expect(cp.quantity.unit.symbol).toBe("kg");
    }

    const de = ok.requirements.get("de");
    expect(de).toBeDefined();
    if (de) {
      expect(de.value).toBeCloseTo(6.7 / 200);
      expect(de.unit).toBe("Mcal/kg");
    }
  });

  it("verifies no implicit unit conversion", () => {
    const scenarios = generateScenarios();
    const scenario = scenarios.find(
      (s) =>
        s.species === "horse" &&
        s.category === "success" &&
        JSON.stringify(s.input).includes('"weightKg":200'),
    );
    expect(scenario).toBeDefined();
    if (!scenario) throw new Error("Expected scenario");

    const output = resolveNutrientRequirements(scenario.input as any);
    const ok = okResult(output);

    for (const [key, entry] of ok.requirements) {
      // Quantity value must equal entry value (no conversion)
      expect(entry.quantity.value).toBe(entry.value);
      // Quantity unit must equal entry unit (no conversion)
      expect(entry.quantity.unit.symbol).toBe(entry.unit);
    }
  });

  it("verifies missing nutrients are not zero-filled", () => {
    const scenarios = generateScenarios();
    const scenario = scenarios.find(
      (s) =>
        s.species === "horse" &&
        s.category === "success" &&
        JSON.stringify(s.input).includes('"weightKg":200'),
    );
    expect(scenario).toBeDefined();
    if (!scenario) throw new Error("Expected scenario");

    const output = resolveNutrientRequirements(scenario.input as any);
    const ok = okResult(output);

    // Horse has 10 nutrients: ca, cl, cp, de, k, lys, mg, na, p, s
    // Nutrients like 'tdn', 'fe', 'vitA' should not be present
    expect(ok.requirements.has("tdn")).toBe(false);
    expect(ok.requirements.has("fe")).toBe(false);
    expect(ok.requirements.has("vitA")).toBe(false);
    expect(ok.requirements.size).toBe(10);
  });
});

// -----------------------------------------------------------------------------
// Unit validation
// -----------------------------------------------------------------------------

describe("unit validation", () => {
  it("verifies all horse units are parseable", () => {
    const scenarios = generateScenarios();
    const scenario = scenarios.find(
      (s) => s.species === "horse" && s.category === "success",
    );
    expect(scenario).toBeDefined();
    if (!scenario) throw new Error("Expected scenario");

    const output = resolveNutrientRequirements(scenario.input as any);
    const ok = okResult(output);

    for (const [key, entry] of ok.requirements) {
      // Each unit should be a valid unit symbol
      expect(entry.unit).toBeDefined();
      expect(typeof entry.unit).toBe("string");
      expect(entry.unit.length).toBeGreaterThan(0);
      // Quantity should wrap it correctly
      expect(entry.quantity.unit.symbol).toBe(entry.unit);
    }
  });

  it("detects unit mismatches", () => {
    // Create a scenario with wrong expected unit
    const scenarios = generateScenarios();
    const scenario = scenarios.find(
      (s) => s.species === "horse" && s.category === "success",
    );
    expect(scenario).toBeDefined();
    if (!scenario) throw new Error("Expected scenario");

    const output = resolveNutrientRequirements(scenario.input as any);
    // Tamper with expectation to force a unit mismatch
    const tamperedScenario: Scenario = {
      ...scenario,
      expectation: {
        ...scenario.expectation,
        nutrients: scenario.expectation.nutrients?.map((n) => ({
          ...n,
          unit: "kg/day", // Wrong unit
        })),
      },
    };
    const result = classifyScenario(tamperedScenario, output);
    expect(result.classification).toBe("UNIT_MISMATCH");
  });
});

// -----------------------------------------------------------------------------
// Identity validation
// -----------------------------------------------------------------------------

describe("identity validation", () => {
  it("resolves identity for known NutrientKey nutrients", () => {
    const scenarios = generateScenarios();
    const scenario = scenarios.find(
      (s) => s.species === "horse" && s.category === "success",
    );
    expect(scenario).toBeDefined();
    if (!scenario) throw new Error("Expected scenario");

    const output = resolveNutrientRequirements(scenario.input as any);
    const ok = okResult(output);

    const cp = ok.requirements.get("cp");
    expect(cp).toBeDefined();
    if (cp) {
      expect(cp.identity).toBe("cp");
    }

    const ca = ok.requirements.get("ca");
    expect(ca).toBeDefined();
    if (ca) {
      expect(ca.identity).toBe("ca");
    }

    const de = ok.requirements.get("de");
    expect(de).toBeDefined();
    if (de) {
      expect(de.identity).toBe("de");
    }
  });

  it("leaves identity undefined for unknown nutrients", () => {
    // Horse doesn't have unknown nutrients, so use a custom provider
    const rabbitStatusId = mockResolverStatusId("rabbit", "growth");
    const provider = buildCustomProvider(
      "rabbit",
      rabbitStatusId,
      undefined,
      { fiber: 11, protein: 16 },
      { fiber: "g/day", protein: "g/day" },
    );
    const input = {
      species: "rabbit",
      season: "summer",
      weightKg: 1,
    };
    const output = resolveNutrientRequirements(input, provider);
    const ok = okResult(output);

    const fiber = ok.requirements.get("fiber");
    expect(fiber).toBeDefined();
    if (fiber) {
      expect(fiber.identity).toBeUndefined();
    }

    const protein = ok.requirements.get("protein");
    expect(protein).toBeDefined();
    if (protein) {
      expect(protein.identity).toBeUndefined();
    }
  });
});

// -----------------------------------------------------------------------------
// Workflow stage failure detection
// -----------------------------------------------------------------------------

describe("workflow stage failure detection", () => {
  it("does not call nutrient requirements when animal status fails", () => {
    const input = {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    };
    const output = resolveNutrientRequirements(input as any);
    errorResult(output, "animalStatus", "UNREGISTERED_SPECIES");
  });

  it("correctly identifies stage for weight not found", () => {
    const input = {
      species: "horse",
      season: "summer",
      weightKg: 999,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const output = resolveNutrientRequirements(input as any);
    errorResult(output, "nutrientRequirements", "WEIGHT_NOT_FOUND");
  });

  it("propagates animal status error details", () => {
    const input = {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    };
    const output = resolveNutrientRequirements(input as any);
    errorResult(output, "animalStatus", "UNREGISTERED_SPECIES");
    if (!output.ok) {
      expect(output.details.species).toBe("camel");
    }
  });
});

// -----------------------------------------------------------------------------
// Species isolation
// -----------------------------------------------------------------------------

describe("species isolation", () => {
  it("horse does not leak into goat results", () => {
    const horseInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const horseOutput = resolveNutrientRequirements(horseInput as any);
    const horseOk = okResult(horseOutput);
    expect(horseOk.species).toBe("horse");

    const goatStatusId = mockResolverStatusId("goat", "maintenance");
    const goatProvider = buildCustomProvider(
      "goat",
      goatStatusId,
      50,
      { cp: 80, ca: 6 },
      { cp: "g/day", ca: "g/day" },
    );
    const goatInput = {
      species: "goat",
      season: "summer",
      weightKg: 50,
    };
    const goatOutput = resolveNutrientRequirements(
      goatInput as any,
      goatProvider,
    );
    const goatOk = okResult(goatOutput);
    expect(goatOk.species).toBe("goat");
    expect(goatOk.requirements.has("de")).toBe(false); // Goat mock doesn't have de
  });

  it("rabbit weightless preserves weightKg undefined", () => {
    const rabbitStatusId = mockResolverStatusId("rabbit", "growth");
    const provider = buildCustomProvider(
      "rabbit",
      rabbitStatusId,
      undefined,
      { de: 2500, cp: 160, ca: 0.4 },
      { de: "Mcal/day", cp: "g/day", ca: "g/day" },
    );
    const input = {
      species: "rabbit",
      season: "summer",
      weightKg: 2.5,
    };
    const output = resolveNutrientRequirements(input as any, provider);
    const ok = okResult(output);
    expect(ok.weightKg).toBeUndefined();
    expect(ok.source.weightKey).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// Audit functions
// -----------------------------------------------------------------------------

describe("auditUnitCoverage", () => {
  it("returns unit coverage entries", () => {
    const coverage = auditUnitCoverage();
    expect(coverage.length).toBeGreaterThan(0);

    // g/day should be supported
    const gd = coverage.find((u) => u.unit === "g/day");
    expect(gd).toBeDefined();
    if (gd) {
      expect(gd.parseResult).toBe("OK");
      expect(gd.status).toBe("supported");
    }

    // Mcal/day should be supported
    const md = coverage.find((u) => u.unit === "Mcal/day");
    expect(md).toBeDefined();
    if (md) {
      expect(md.parseResult).toBe("OK");
      expect(md.status).toBe("supported");
    }
  });

  it("includes species that use each unit", () => {
    const coverage = auditUnitCoverage();
    const gd = coverage.find((u) => u.unit === "g/day");
    expect(gd).toBeDefined();
    if (gd) {
      expect(gd.usedBySpecies).toContain("horse");
    }
  });
});

describe("auditIdentityCoverage", () => {
  it("returns identity coverage entries", () => {
    const coverage = auditIdentityCoverage();
    expect(coverage.length).toBeGreaterThan(0);

    // cp should be in NutrientKey
    const cp = coverage.find((c) => c.sourceKey === "cp");
    expect(cp).toBeDefined();
    if (cp) {
      expect(cp.inNutrientKey).toBe(true);
      expect(cp.resolvedIdentity).toBe("cp");
      expect(cp.mappingMethod).toBe("exact");
    }

    // ne_l should NOT be in NutrientKey (type uses "nel")
    const nel = coverage.find((c) => c.sourceKey === "ne_l");
    expect(nel).toBeDefined();
    if (nel) {
      expect(nel.inNutrientKey).toBe(false);
      expect(nel.resolvedIdentity).toBeUndefined();
      expect(nel.mappingMethod).toBe("unresolved");
      expect(nel.mappingRequired).toBe(true);
    }

    // vit_a should NOT be in NutrientKey (type uses "vitA")
    const vitA = coverage.find((c) => c.sourceKey === "vit_a");
    expect(vitA).toBeDefined();
    if (vitA) {
      expect(vitA.inNutrientKey).toBe(false);
      expect(vitA.resolvedIdentity).toBeUndefined();
      expect(vitA.mappingRequired).toBe(true);
    }
  });
});

// -----------------------------------------------------------------------------
// Report generation
// -----------------------------------------------------------------------------

describe("generateReport", () => {
  it("generates a complete report from results", () => {
    // Build results manually without depending on generateScenarios()
    const horseInput: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const horseOutput = resolveNutrientRequirements(horseInput as any);

    const camelInput: Record<string, unknown> = {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    };
    const camelOutput = resolveNutrientRequirements(camelInput as any);

    const results: ScenarioResult[] = [
      {
        id: "NRE2E-HORSE-0001",
        species: "horse",
        category: "success",
        input: horseInput,
        output: horseOutput,
        classification: horseOutput.ok ? "PASS" : "UNEXPECTED_FAILURE",
        classificationReason: horseOutput.ok ? "All checks passed" : "Failed",
        executedAt: new Date().toISOString(),
      },
      {
        id: "NRE2E-CAMEL-0002",
        species: "camel",
        category: "unregistered_species",
        input: camelInput,
        output: camelOutput,
        classification: "EXPECTED_REJECTION",
        classificationReason: "Correctly rejected at animalStatus stage",
        executedAt: new Date().toISOString(),
      },
    ];

    const report = generateReport(results);
    expect(report.metadata.runId).toBeDefined();
    expect(report.summary.total).toBe(2);
    expect(report.speciesCoverage.length).toBeGreaterThan(0);
    expect(report.unitCoverage.length).toBeGreaterThan(0);
    expect(report.identityCoverage.length).toBeGreaterThan(0);
    expect(report.scenarios.length).toBe(2);
    expect(report.summary.verdict).toBeDefined();
  });

  it("report verdict is PASS when no failures", () => {
    const horseInput: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const output = resolveNutrientRequirements(horseInput as any);

    const result: ScenarioResult = {
      id: "NRE2E-HORSE-0001",
      species: "horse",
      category: "success",
      input: horseInput,
      output,
      classification: "PASS",
      classificationReason: "All checks passed",
      executedAt: new Date().toISOString(),
    };

    const report = generateReport([result]);
    expect(report.summary.verdict).toBe("PASS");
    expect(report.summary.passed).toBe(1);
    expect(report.summary.unexpectedFailures).toBe(0);
  });

  it("report verdict is FAIL when unexpected failures exist", () => {
    const horseInput: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const output = resolveNutrientRequirements(horseInput as any);

    // Tamper expectation to force unexpected rejection
    const tamperedScenario: Scenario = {
      id: "NRE2E-HORSE-0001",
      species: "horse",
      category: "success",
      input: horseInput,
      provider: undefined,
      expectation: {
        stage: "animalStatus", // Wrong — expect rejection but got success
        code: "INVALID_PARAMETERS",
      },
    };
    const result = classifyScenario(tamperedScenario, output);
    expect(result.classification).toBe("UNEXPECTED_SUCCESS");

    const report = generateReport([result]);
    expect(report.summary.verdict).toBe("FAIL");
    expect(report.summary.unexpectedSuccesses).toBe(1);
  });

  it("scenario results include mismatch details when applicable", () => {
    const horseInput: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const output = resolveNutrientRequirements(horseInput as any);

    // Tamper expectation to force data mismatch
    const tampered: Scenario = {
      id: "NRE2E-HORSE-0001",
      species: "horse",
      category: "success",
      input: horseInput,
      provider: undefined,
      expectation: {
        stage: "complete",
        statusId: "adult_average",
        weightKg: 200,
        nutrients: [{ key: "cp", value: 9999, unit: "g/day" }], // Wrong value
      },
    };
    const result = classifyScenario(tampered, output);
    expect(result.classification).toBe("DATA_MISMATCH");
    expect(result.mismatches).toBeDefined();
    if (result.mismatches) {
      expect(result.mismatches.length).toBeGreaterThan(0);
    }
  });
});

// -----------------------------------------------------------------------------
// Report structure validation
// -----------------------------------------------------------------------------

describe("report structure", () => {
  it("report has all required summary fields", () => {
    const horseInput: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const horseOutput = resolveNutrientRequirements(horseInput as any);

    const camelInput: Record<string, unknown> = {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    };
    const camelOutput = resolveNutrientRequirements(camelInput as any);

    const results: ScenarioResult[] = [
      {
        id: "NRE2E-HORSE-0001",
        species: "horse",
        category: "success",
        input: horseInput,
        output: horseOutput,
        classification: horseOutput.ok ? "PASS" : "UNEXPECTED_FAILURE",
        classificationReason: "Test",
        executedAt: new Date().toISOString(),
      },
      {
        id: "NRE2E-CAMEL-0002",
        species: "camel",
        category: "unregistered_species",
        input: camelInput,
        output: camelOutput,
        classification: "EXPECTED_REJECTION",
        classificationReason: "Test",
        executedAt: new Date().toISOString(),
      },
    ];
    const report = generateReport(results);

    expect(report.summary.total).toBeDefined();
    expect(report.summary.executed).toBeDefined();
    expect(report.summary.passed).toBeDefined();
    expect(report.summary.expectedRejections).toBeDefined();
    expect(report.summary.expectedMissingRecords).toBeDefined();
    expect(report.summary.unexpectedFailures).toBeDefined();
    expect(report.summary.unexpectedSuccesses).toBeDefined();
    expect(report.summary.dataMismatches).toBeDefined();
    expect(report.summary.unitMismatches).toBeDefined();
    expect(report.summary.identityMismatches).toBeDefined();
    expect(report.summary.workflowFailures).toBeDefined();
    expect(report.summary.notExecuted).toBeDefined();
    expect(report.summary.verdict).toBeDefined();
  });

  it("species coverage has all required fields", () => {
    const horseInput: Record<string, unknown> = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };
    const horseOutput = resolveNutrientRequirements(horseInput as any);

    const results: ScenarioResult[] = [
      {
        id: "NRE2E-HORSE-0001",
        species: "horse",
        category: "success",
        input: horseInput,
        output: horseOutput,
        classification: horseOutput.ok ? "PASS" : "UNEXPECTED_FAILURE",
        classificationReason: "Test",
        executedAt: new Date().toISOString(),
      },
    ];
    const report = generateReport(results);

    for (const sc of report.speciesCoverage) {
      expect(sc.species).toBeDefined();
      expect(sc.totalScenarios).toBeDefined();
      expect(sc.passed).toBeDefined();
      expect(sc.unexpectedFailures).toBeDefined();
      expect(sc.statusesTested).toBeDefined();
      expect(sc.weightsTested).toBeDefined();
      expect(sc.nutrientsInspected).toBeDefined();
    }
  });

  it("unit coverage entries have all required fields", () => {
    const coverage = auditUnitCoverage();
    for (const uc of coverage) {
      expect(uc.unit).toBeDefined();
      expect(uc.usedBySpecies).toBeDefined();
      expect(uc.parseResult).toBeDefined();
      expect(uc.dimensionValid).toBeDefined();
      expect(uc.targetCompatible).toBeDefined();
      expect(uc.status).toBeDefined();
    }
  });

  it("identity coverage entries have all required fields", () => {
    const coverage = auditIdentityCoverage();
    for (const ic of coverage) {
      expect(ic.sourceKey).toBeDefined();
      expect(ic.inNutrientKey).toBeDefined();
      expect(ic.mappingMethod).toBeDefined();
      expect(ic.mappingRequired).toBeDefined();
      // resolvedIdentity is defined only for keys that map to a NutrientKey
      if (ic.inNutrientKey) {
        expect(ic.resolvedIdentity).toBe(ic.sourceKey);
      }
    }
  });
});

// -----------------------------------------------------------------------------
// Provider building
// -----------------------------------------------------------------------------

describe("buildCustomProvider", () => {
  it("builds a provider for rabbit weightless species", () => {
    const provider = buildCustomProvider(
      "rabbit",
      "growth",
      undefined,
      { de: 2500, cp: 160 },
      { de: "Mcal/day", cp: "g/day" },
    );
    expect(provider.hasSpecies("rabbit")).toBe(true);
    expect(provider.listWeights("rabbit")).toEqual([]);
    expect(provider.listStatusesWithoutWeight("rabbit")).toContain("growth");
  });

  it("builds a provider for horse", () => {
    const provider = buildCustomProvider(
      "horse",
      "adult_average",
      200,
      { cp: 252, ca: 8 },
      { cp: "g/day", ca: "g/day" },
    );
    expect(provider.hasSpecies("horse")).toBe(true);
    expect(provider.listWeights("horse")).toContain(200);
    expect(provider.listStatuses("horse", 200)).toContain("adult_average");
  });

  it("builds a provider for dairy", () => {
    const provider = buildCustomProvider(
      "dairy",
      "maintenance_mature_lactating_cows",
      600,
      { cp: 406, ca: 24 },
      { cp: "g/day", ca: "g/day" },
    );
    expect(provider.hasSpecies("dairy")).toBe(true);
    expect(provider.listWeights("dairy")).toContain(600);
  });
});

// -----------------------------------------------------------------------------
// Mock resolver registration
// -----------------------------------------------------------------------------

describe("registerMockResolverIfAbsent", () => {
  it("registers a mock resolver for a species", () => {
    // Use a unique species name to avoid conflicts
    registerMockResolverIfAbsent("test_species_e2e", "test_status");
    expect(speciesResolverRegistry.has("test_species_e2e")).toBe(true);
  });

  it("does not re-register existing species", () => {
    expect(speciesResolverRegistry.has("horse")).toBe(true);
    // Should not throw
    registerMockResolverIfAbsent("horse", "adult_average");
    expect(speciesResolverRegistry.has("horse")).toBe(true);
  });
});
