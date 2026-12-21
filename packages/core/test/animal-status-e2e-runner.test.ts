import { describe, expect, it } from "vitest";

import {
  resolveAnimalStatus,
  AnimalStatusErrorCode,
  type AnimalStatusResult,
} from "../calc/animal-status";

// Import E2E runner functions (no side effects due to import.meta.main guard).
import {
  generateAllCases,
  generateGrowingCases,
  generateWorkerCases,
  generateMaintainedCases,
  generateBreederMaleCases,
  generateBreederFemaleCases,
  generateInvalidCases,
  runE2ESuite,
  type E2ETestCase,
  type E2EResult,
  type E2ERunReport,
} from "../scripts/animal-status-e2e-runner";

//==========================================================================================//
//  Test helpers                                                                            //
//==========================================================================================//

function ok(
  result: AnimalStatusResult,
): Extract<AnimalStatusResult, { success: true }> {
  expect(result.success).toBe(true);
  if (!result.success) throw new Error("Expected ok result");
  return result;
}

function fail(
  result: AnimalStatusResult,
): Extract<AnimalStatusResult, { success: false }> {
  expect(result.success).toBe(false);
  if (result.success) throw new Error("Expected error result");
  return result;
}

//==========================================================================================//
//  1. Combination generator determinism                                                    //
//==========================================================================================//

describe("E2E Runner — Generator Determinism", () => {
  it("produces identical cases on repeated calls", () => {
    const cases1 = generateAllCases();
    const cases2 = generateAllCases();
    expect(cases1).toEqual(cases2);
  });

  it("produces stable case IDs", () => {
    const cases1 = generateAllCases();
    const cases2 = generateAllCases();
    for (let i = 0; i < cases1.length; i++) {
      expect(cases1[i].id).toBe(cases2[i].id);
    }
  });

  it("produces sequential case IDs starting from case-00001", () => {
    const cases = generateAllCases();
    expect(cases[0].id).toBe("case-00001");
    expect(cases[cases.length - 1].id).toBe(
      `case-${String(cases.length).padStart(5, "0")}`,
    );
  });

  it("has no duplicate case IDs", () => {
    const cases = generateAllCases();
    const ids = cases.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

//==========================================================================================//
//  2. Valid combination generation                                                         //
//==========================================================================================//

describe("E2E Runner — Valid Combination Generation", () => {
  it("generates growing cases with correct structure", () => {
    const cases = generateGrowingCases();
    expect(cases.length).toBeGreaterThan(0);
    for (const c of cases) {
      expect(c.category).toBe("growing");
      expect(c.input.species).toBe("horse");
      expect(c.input.season).toMatch(/^(summer|winter)$/);
      expect(typeof c.input.weightKg).toBe("number");
      expect(c.input.weightKg).toBeGreaterThan(0);
      expect(typeof c.input.ageInMonths).toBe("number");
      expect(c.input.ageInMonths).toBeGreaterThanOrEqual(0);
      expect(c.input.ageInMonths).toBeLessThanOrEqual(24);
    }
  });

  it("generates growing cases with workIntensity for ages 13-18", () => {
    const cases = generateGrowingCases();
    const age13to18 = cases.filter((c) => {
      const age = c.input.ageInMonths as number;
      return age >= 13 && age <= 18;
    });
    for (const c of age13to18) {
      // Either bare (no workIntensity -> growing_18m) or light/moderate
      expect(
        c.input.workIntensity === undefined ||
          c.input.workIntensity === "light" ||
          c.input.workIntensity === "moderate",
      ).toBe(true);
    }
    // Should have at least one bare case and at least one workIntensity case
    const bareCases = age13to18.filter(
      (c) => c.input.workIntensity === undefined,
    );
    const wiCases = age13to18.filter(
      (c) => c.input.workIntensity !== undefined,
    );
    expect(bareCases.length).toBeGreaterThan(0);
    expect(wiCases.length).toBeGreaterThan(0);
  });

  it("generates growing cases with workIntensity for ages 19-23", () => {
    const cases = generateGrowingCases();
    const age19to23 = cases.filter((c) => {
      const age = c.input.ageInMonths as number;
      return age >= 19 && age <= 23;
    });
    for (const c of age19to23) {
      expect(c.input.workIntensity).toMatch(
        /^(light|moderate|heavy|very_heavy)$/,
      );
    }
  });

  it("generates growing case at exactly age 24 without workIntensity", () => {
    const cases = generateGrowingCases();
    const age24 = cases.filter((c) => (c.input.ageInMonths as number) === 24);
    expect(age24.length).toBeGreaterThan(0);
    for (const c of age24) {
      expect(c.input.workIntensity).toBeUndefined();
    }
  });

  it("generates worker cases with workIntensity", () => {
    const cases = generateWorkerCases();
    expect(cases.length).toBeGreaterThan(0);
    for (const c of cases) {
      expect(c.category).toBe("worker");
      expect(c.input.productionCategory).toBe("worker");
      expect(c.input.workIntensity).toMatch(
        /^(light|moderate|heavy|very_heavy)$/,
      );
      expect(c.input.ageInMonths as number).toBeGreaterThan(24);
    }
  });

  it("generates maintained cases with maintenanceLevel", () => {
    const cases = generateMaintainedCases();
    expect(cases.length).toBeGreaterThan(0);
    for (const c of cases) {
      expect(c.category).toBe("maintained");
      expect(c.input.productionCategory).toBe("maintained");
      expect(c.input.maintenanceLevel).toMatch(/^(minimum|average|high)$/);
      expect(c.input.ageInMonths as number).toBeGreaterThan(24);
    }
  });

  it("generates breeder male cases with isBreeding", () => {
    const cases = generateBreederMaleCases();
    expect(cases.length).toBeGreaterThan(0);
    for (const c of cases) {
      expect(c.category).toBe("breeder");
      expect(c.input.sex).toBe("male");
      expect(c.input.productionCategory).toBe("breeder");
      expect(typeof c.input.isBreeding).toBe("boolean");
      expect(c.input.ageInMonths as number).toBeGreaterThan(24);
    }
  });

  it("generates breeder female cases with pregnancyMonth or lactationMonth", () => {
    const cases = generateBreederFemaleCases();
    expect(cases.length).toBeGreaterThan(0);
    for (const c of cases) {
      expect(c.category).toBe("breeder");
      expect(c.input.sex).toBe("female");
      expect(c.input.productionCategory).toBe("breeder");
      const hasPregnant = c.input.pregnancyMonth !== undefined;
      const hasLactating = c.input.lactationMonth !== undefined;
      expect(hasPregnant || hasLactating).toBe(true);
      expect(c.input.ageInMonths as number).toBeGreaterThan(24);
    }
  });

  it("all valid cases include species, season, weightKg", () => {
    const allCases = [
      ...generateGrowingCases(),
      ...generateWorkerCases(),
      ...generateMaintainedCases(),
      ...generateBreederMaleCases(),
      ...generateBreederFemaleCases(),
    ];
    for (const c of allCases) {
      expect(c.input.species).toBe("horse");
      expect(c.input.season).toMatch(/^(summer|winter)$/);
      expect(typeof c.input.weightKg).toBe("number");
      expect(c.input.weightKg).toBeGreaterThan(0);
    }
  });
});

//==========================================================================================//
//  3. Invalid combination generation                                                       //
//==========================================================================================//

describe("E2E Runner — Invalid Combination Generation", () => {
  it("generates invalid cases with expected structure", () => {
    const cases = generateInvalidCases();
    expect(cases.length).toBeGreaterThan(0);
    for (const c of cases) {
      expect(c.category).toBe("invalid");
      expect(c.input.species).toBeDefined();
      expect(c.input.season).toBeDefined();
      expect(c.input.weightKg).toBeDefined();
    }
  });

  it("includes missing age case", () => {
    const cases = generateInvalidCases();
    const missingAge = cases.find((c) => c.input.ageInMonths === undefined);
    expect(missingAge).toBeDefined();
  });

  it("includes negative age case", () => {
    const cases = generateInvalidCases();
    const negativeAge = cases.find(
      (c) =>
        typeof c.input.ageInMonths === "number" &&
        (c.input.ageInMonths as number) < 0,
    );
    expect(negativeAge).toBeDefined();
  });

  it("includes zero weight case", () => {
    const cases = generateInvalidCases();
    const zeroWeight = cases.find((c) => c.input.weightKg === 0);
    expect(zeroWeight).toBeDefined();
  });

  it("includes unknown species case", () => {
    const cases = generateInvalidCases();
    const unknownSpecies = cases.find((c) => c.input.species !== "horse");
    expect(unknownSpecies).toBeDefined();
  });

  it("includes male pregnancy case", () => {
    const cases = generateInvalidCases();
    const malePregnant = cases.find(
      (c) => c.input.sex === "male" && c.input.pregnancyMonth !== undefined,
    );
    expect(malePregnant).toBeDefined();
  });

  it("includes pregnancy month out of range", () => {
    const cases = generateInvalidCases();
    const pm12 = cases.find(
      (c) =>
        typeof c.input.pregnancyMonth === "number" &&
        (c.input.pregnancyMonth as number) > 11,
    );
    expect(pm12).toBeDefined();
  });
});

//==========================================================================================//
//  4. Deduplication                                                                        //
//==========================================================================================//

describe("E2E Runner — Deduplication", () => {
  it("has no identical input combinations across all generators", () => {
    const cases = generateAllCases();
    const inputs = cases.map((c) => JSON.stringify(c.input));
    const uniqueInputs = new Set(inputs);
    expect(uniqueInputs.size).toBe(inputs.length);
  });
});

//==========================================================================================//
//  5. E2E execution engine                                                                 //
//==========================================================================================//

describe("E2E Runner — Execution Engine", () => {
  it("executes all generated cases through production function", () => {
    const cases = generateAllCases().slice(0, 20);
    const report = runE2ESuite(cases);
    expect(report.results.length).toBe(cases.length);
    for (const result of report.results) {
      expect(result.caseId).toBeDefined();
      expect(result.input).toBeDefined();
      expect(result.result).toBeDefined();
      expect(result.executedAt).toBeDefined();
    }
  });

  it("preserves exact input parameters in results", () => {
    const testInput = {
      species: "horse",
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      sex: "female",
      productionCategory: "breeder",
      pregnancyMonth: 5,
    };
    const cases: E2ETestCase[] = [
      { id: "case-00001", input: testInput, category: "breeder" },
    ];
    const report = runE2ESuite(cases);
    expect(report.results[0].input).toEqual(testInput);
  });

  it("collects actual production results without mocking", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 6,
        },
        category: "growing",
      },
    ];
    const report = runE2ESuite(cases);
    const result = report.results[0];
    const output = ok(result.result);
    expect(output.statusId).toBe("growing_6m");
    expect(output.species).toBe("horse");
    expect(output.statusDefinition).toBeDefined();
  });

  it("collects structured errors for rejected cases", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "cattle",
          season: "summer",
          weightKg: 500,
          ageInMonths: 6,
        },
        category: "invalid",
        expected: {
          kind: "rejected",
          errorCode: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
          reason:
            "Only horse is registered; cattle must be rejected without fallback.",
        },
      },
    ];
    const report = runE2ESuite(cases);
    const result = report.results[0];
    const error = fail(result.result);
    expect(error.code).toBeDefined();
    expect(error.message).toBeDefined();
    expect(error.species).toBe("cattle");
    expect(result.classification).toBe("rejected");
    expect(report.summary.rejected).toBe(1);
    expect(report.summary.failed).toBe(0);
  });

  it("reports minimum-age rejections correctly (fractional and zero ages)", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 0,
        },
        category: "invalid",
      },
      {
        id: "case-00002",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 3.5,
        },
        category: "invalid",
      },
    ];
    const report = runE2ESuite(cases);
    for (const result of report.results) {
      const error = fail(result.result);
      expect(error.code).toBe(
        AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
      );
      expect((error as { statusId?: unknown }).statusId).toBeUndefined();
      expect(error.parameterDetails).toMatchObject({
        receivedAgeInMonths: result.input.ageInMonths,
        minimumAgeInMonths: 4,
      });
    }
    expect(report.summary.rejected).toBe(2);
    expect(report.summary.failed).toBe(0);
    expect(report.summary.passed).toBe(0);
  });

  it("does not automatically convert undeclared error codes into expected rejections", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "cattle",
          season: "summer",
          weightKg: 500,
          ageInMonths: 6,
        },
        category: "invalid",
      },
      {
        id: "case-00002",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 30,
        },
        category: "invalid",
      },
    ];
    const report = runE2ESuite(cases);

    const unknownSpecies = report.results[0];
    expect(unknownSpecies.classification).toBe("unexpected_failure");
    expect(report.unexpectedFailures[0].actual).toMatchObject({
      success: false,
      code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
    });

    const insufficient = report.results[1];
    expect(insufficient.classification).toBe("insufficient_information");
    expect(fail(insufficient.result).code).toBe(
      AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
    );

    expect(report.summary.rejected).toBe(0);
    expect(report.summary.insufficientInformation).toBe(1);
    expect(report.summary.failed).toBe(1);
    expect(report.verdict).toBe("fail");
  });
});

//==========================================================================================//
//  6. Status coverage calculation                                                          //
//==========================================================================================//

describe("E2E Runner — Status Coverage", () => {
  it("calculates coverage correctly for known statuses", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 6,
        },
        category: "growing",
      },
      {
        id: "case-00002",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 12,
        },
        category: "growing",
      },
    ];
    const report = runE2ESuite(cases);
    expect(report.summary.uniqueStatuses).toBe(2);
    expect(report.summary.expectedStatuses).toBeGreaterThan(0);
    const statusIds = report.coverage.map((c) => c.statusId);
    expect(statusIds).toContain("growing_6m");
    expect(statusIds).toContain("growing_12m");
  });

  it("reports unreachable statuses", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 6,
        },
        category: "growing",
      },
    ];
    const report = runE2ESuite(cases);
    expect(report.unreachable.length).toBeGreaterThan(0);
    // growing_6m is covered, so it should NOT be unreachable
    expect(report.unreachable).not.toContain("growing_6m");
  });

  it("maps case IDs to discovered statuses", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 6,
        },
        category: "growing",
      },
    ];
    const report = runE2ESuite(cases);
    const entry = report.coverage.find((c) => c.statusId === "growing_6m");
    expect(entry).toBeDefined();
    expect(entry!.caseIds).toContain("case-00001");
    expect(entry!.inputExamples.length).toBeGreaterThan(0);
  });
});

//==========================================================================================//
//  7. Full E2E integration test — all 37 expected Horse statuses                          //
//==========================================================================================//

describe("E2E Runner — Full Horse Coverage Integration", () => {
  it("attempts all expected Horse statuses through production resolver", () => {
    const cases = generateAllCases();
    const report = runE2ESuite(cases);

    // Should generate a substantial number of cases
    expect(cases.length).toBeGreaterThan(1000);

    // Should have many successful resolutions
    expect(report.summary.passed).toBeGreaterThan(100);

    // Should have unique statuses discovered
    expect(report.summary.uniqueStatuses).toBeGreaterThan(10);

    // All results must come from the real production function (no mocks)
    for (const result of report.results) {
      if (result.result.success) {
        // Verify the statusId exists in authoritative definitions
        expect(result.result.statusDefinition).toBeDefined();
        expect(typeof result.result.statusDefinition).toBe("object");
        // Verify species matches input
        expect(result.result.species).toBe(result.input.species);
        // Verify parameters are preserved
        expect(result.input.ageInMonths).toBeDefined();
      }
    }
  });

  it("reaches growing statuses through production resolver", () => {
    const cases = generateGrowingCases();
    const report = runE2ESuite(cases);
    const statusIds = new Set(
      report.results
        .map((r) => r.result)
        .filter(
          (r): r is Extract<AnimalStatusResult, { success: true }> => r.success,
        )
        .map((r) => r.statusId),
    );
    expect(statusIds.has("growing_4m")).toBe(true);
    expect(statusIds.has("growing_6m")).toBe(true);
    expect(statusIds.has("growing_12m")).toBe(true);
    expect(statusIds.has("growing_18m")).toBe(true);
    expect(statusIds.has("growing_24m")).toBe(true);
    expect(statusIds.has("growing_18m_light")).toBe(true);
    expect(statusIds.has("growing_18m_moderate")).toBe(true);
    expect(statusIds.has("growing_24m_light")).toBe(true);
    expect(statusIds.has("growing_24m_moderate")).toBe(true);
    expect(statusIds.has("growing_24m_heavy")).toBe(true);
    expect(statusIds.has("growing_24m_very_heavy")).toBe(true);
  });

  it("reaches adult worker statuses through production resolver", () => {
    const cases = generateWorkerCases();
    const report = runE2ESuite(cases);
    const statusIds = new Set(
      report.results
        .map((r) => r.result)
        .filter(
          (r): r is Extract<AnimalStatusResult, { success: true }> => r.success,
        )
        .map((r) => r.statusId),
    );
    expect(statusIds.has("working_light")).toBe(true);
    expect(statusIds.has("working_moderate")).toBe(true);
    expect(statusIds.has("working_heavy")).toBe(true);
    expect(statusIds.has("working_very_heavy")).toBe(true);
  });

  it("reaches adult maintained statuses through production resolver", () => {
    const cases = generateMaintainedCases();
    const report = runE2ESuite(cases);
    const statusIds = new Set(
      report.results
        .map((r) => r.result)
        .filter(
          (r): r is Extract<AnimalStatusResult, { success: true }> => r.success,
        )
        .map((r) => r.statusId),
    );
    expect(statusIds.has("adult_minimum")).toBe(true);
    expect(statusIds.has("adult_average")).toBe(true);
    expect(statusIds.has("adult_high")).toBe(true);
  });

  it("reaches stallion statuses through production resolver", () => {
    const cases = generateBreederMaleCases();
    const report = runE2ESuite(cases);
    const statusIds = new Set(
      report.results
        .map((r) => r.result)
        .filter(
          (r): r is Extract<AnimalStatusResult, { success: true }> => r.success,
        )
        .map((r) => r.statusId),
    );
    expect(statusIds.has("stallions_breeding")).toBe(true);
    expect(statusIds.has("stallions_nonbreeding")).toBe(true);
  });

  it("reaches pregnant and lactating statuses through production resolver", () => {
    const cases = generateBreederFemaleCases();
    const report = runE2ESuite(cases);
    const statusIds = new Set(
      report.results
        .map((r) => r.result)
        .filter(
          (r): r is Extract<AnimalStatusResult, { success: true }> => r.success,
        )
        .map((r) => r.statusId),
    );
    expect(statusIds.has("pregnant_1m")).toBe(true);
    expect(statusIds.has("pregnant_11m")).toBe(true);
    expect(statusIds.has("lactating_1m")).toBe(true);
    expect(statusIds.has("lactating_6m")).toBe(true);
  });

  it("rejects invalid combinations correctly", () => {
    const cases = generateInvalidCases();
    const report = runE2ESuite(cases);
    for (const result of report.results) {
      const error = fail(result.result);
      // Invalid cases should produce structured errors
      expect(error.code).toBeDefined();
      expect(error.message).toBeDefined();
    }
  });

  it("has no mocked production status results", () => {
    const cases = generateAllCases();
    const report = runE2ESuite(cases);
    // Every successful result must have a statusDefinition from authoritative sources
    for (const result of report.results) {
      if (result.result.success) {
        expect(result.result.statusDefinition).toBeDefined();
        // The statusId must be a real status from definitions, not fabricated
        expect(typeof result.result.statusId).toBe("string");
        expect(result.result.statusId.length).toBeGreaterThan(0);
      }
    }
  });
});

//==========================================================================================//
//  8. Report structure                                                                     //
//==========================================================================================//

describe("E2E Runner — Report Structure", () => {
  it("produces a well-structured run report", () => {
    const cases = generateAllCases().slice(0, 10);
    const report = runE2ESuite(cases);

    expect(report.metadata.runId).toBeDefined();
    expect(report.metadata.timestamp).toBeDefined();
    expect(report.metadata.species).toBe("horse");
    expect(report.metadata.totalCases).toBe(10);
    expect(typeof report.metadata.durationMs).toBe("number");

    expect(report.results.length).toBe(10);
    expect(report.coverage).toBeDefined();
    expect(report.unreachable).toBeDefined();

    expect(report.summary.total).toBe(10);
    expect(typeof report.summary.passed).toBe("number");
    expect(typeof report.summary.failed).toBe("number");
    expect(typeof report.summary.rejected).toBe("number");
    expect(typeof report.summary.insufficientInformation).toBe("number");
    expect(typeof report.summary.uniqueStatuses).toBe("number");
    expect(typeof report.summary.expectedStatuses).toBe("number");
    expect(typeof report.summary.missingStatuses).toBe("number");
    expect(Array.isArray(report.unexpectedFailures)).toBe(true);
    expect(["pass", "fail", "incomplete"]).toContain(report.verdict);
  });

  it("coverage entries include case IDs and input examples", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 6,
        },
        category: "growing",
      },
    ];
    const report = runE2ESuite(cases);
    const entry = report.coverage.find((c) => c.statusId === "growing_6m");
    expect(entry).toBeDefined();
    expect(Array.isArray(entry!.caseIds)).toBe(true);
    expect(entry!.caseIds.length).toBeGreaterThan(0);
    expect(Array.isArray(entry!.inputExamples)).toBe(true);
    expect(entry!.inputExamples.length).toBeGreaterThan(0);
  });
});

//==========================================================================================//
//  9. Large test-run handling                                                              //
//==========================================================================================//

describe("E2E Runner — Large Test Run", () => {
  it("handles the full 1683-case suite without errors", () => {
    const cases = generateAllCases();
    expect(cases.length).toBe(1683);
    const report = runE2ESuite(cases);
    expect(report.results.length).toBe(1683);
    expect(report.summary.total).toBe(1683);
  });

  it("full suite produces 37 reachable and 0 unreachable Horse statuses", () => {
    const cases = generateAllCases();
    const report = runE2ESuite(cases);
    expect(report.summary.uniqueStatuses).toBe(37);
    expect(report.summary.missingStatuses).toBe(0);
    expect(report.unreachable).toHaveLength(0);
  });

  it("reports all below-4-month generated inputs as rejected with no status", () => {
    const cases = generateAllCases();
    const report = runE2ESuite(cases);
    const belowMinimum = report.results.filter(
      (r) =>
        typeof r.input.ageInMonths === "number" &&
        (r.input.ageInMonths as number) >= 0 &&
        (r.input.ageInMonths as number) < 4,
    );
    expect(belowMinimum.length).toBeGreaterThan(0);
    for (const result of belowMinimum) {
      const error = fail(result.result);
      expect(error.code).toBe(
        AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
      );
      expect((error as { statusId?: unknown }).statusId).toBeUndefined();
      expect(result.result.success).toBe(false);
    }
  });

  it("reports the new minimum-age error code under rejected, not failed", () => {
    const cases: E2ETestCase[] = [
      {
        id: "case-00001",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 3.999,
        },
        category: "invalid",
      },
      {
        id: "case-00002",
        input: {
          species: "horse",
          season: "summer",
          weightKg: 500,
          ageInMonths: 4,
        },
        category: "growing",
      },
    ];
    const report = runE2ESuite(cases);
    expect(report.summary.passed).toBe(1);
    expect(report.summary.rejected).toBe(1);
    expect(report.summary.failed).toBe(0);
  });

  it("classifies the six former failures by domain outcome with no unexpected failures", () => {
    const cases = generateAllCases();
    const report = runE2ESuite(cases);

    const byCaseId = new Map(
      report.results.map((result) => [result.caseId, result]),
    );

    const unknownSpecies = byCaseId.get("case-01671");
    expect(unknownSpecies?.input).toEqual({
      species: "cattle",
      season: "summer",
      weightKg: 500,
      ageInMonths: 6,
    });
    expect(unknownSpecies?.classification).toBe("rejected");
    expect(fail(unknownSpecies!.result).code).toBe(
      AnimalStatusErrorCode.UNREGISTERED_SPECIES,
    );

    const insufficientCaseIds = [
      "case-01677",
      "case-01678",
      "case-01679",
      "case-01680",
      "case-01681",
    ];
    for (const caseId of insufficientCaseIds) {
      const result = byCaseId.get(caseId);
      expect(result).toBeDefined();
      expect(result?.classification).toBe("insufficient_information");
      expect(fail(result!.result).code).toBe(
        AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      );
      expect(result?.expected?.kind).toBe("insufficient_information");
      expect(result?.expected?.reason.length).toBeGreaterThan(0);
    }

    expect(report.summary.total).toBe(1683);
    expect(report.summary.passed).toBe(1632);
    expect(report.summary.rejected).toBe(46);
    expect(report.summary.insufficientInformation).toBe(5);
    expect(report.summary.failed).toBe(0);
    expect(report.summary.uniqueStatuses).toBe(37);
    expect(report.summary.missingStatuses).toBe(0);
    expect(report.unexpectedFailures).toHaveLength(0);
    expect(report.verdict).toBe("pass");
  });

  it("requires every generated case to declare an explicit justified expectation", () => {
    const cases = generateAllCases();
    for (const testCase of cases) {
      expect(testCase.expected).toBeDefined();
      expect(testCase.expected?.kind).toMatch(
        /^(success|rejected|insufficient_information)$/,
      );
      expect(testCase.expected?.reason.trim().length).toBeGreaterThan(0);
    }
  });

  it("reports unexpected failures with details and never passes on coverage alone", () => {
    const cases = generateAllCases();
    // Change one expected status to a different valid status while coverage
    // remains complete (all 37 statuses are still reached by other cases).
    const targetIndex = cases.findIndex(
      (testCase) =>
        testCase.input.ageInMonths === 6 &&
        testCase.input.season === "summer" &&
        testCase.input.weightKg === 100,
    );
    expect(targetIndex).toBeGreaterThanOrEqual(0);
    const original = cases[targetIndex];
    expect(original.expected?.kind).toBe("success");
    if (original.expected?.kind !== "success")
      throw new Error("Expected success case");
    cases[targetIndex] = {
      ...original,
      expected: {
        kind: "success",
        statusId: "growing_12m",
        reason:
          "Deliberately mismatched expectation for failure-reporting test.",
      },
    };

    const report = runE2ESuite(cases);
    expect(report.summary.uniqueStatuses).toBe(37);
    expect(report.summary.missingStatuses).toBe(0);
    expect(report.summary.failed).toBe(1);
    expect(report.verdict).toBe("fail");
    expect(report.unexpectedFailures).toHaveLength(1);
    expect(report.unexpectedFailures[0]).toMatchObject({
      caseId: original.id,
      input: original.input,
      expected: {
        kind: "success",
        statusId: "growing_12m",
      },
      actual: {
        success: true,
        statusId: "growing_6m",
      },
    });
    expect(report.unexpectedFailures[0].reason).toContain("growing_12m");
  });
});
