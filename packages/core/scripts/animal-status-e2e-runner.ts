#!/usr/bin/env tsx
//==========================================================================================//
//  Animal Status — Exhaustive E2E Test Runner                                              //
//  Systematically generates input combinations, calls the production resolveAnimalStatus(),//
//  and reports coverage through a TUI interface and JSON export.                           //
//==========================================================================================//

import readline from "readline";
import chalk from "chalk";
import {
  resolveAnimalStatus,
  AnimalStatusErrorCode,
  speciesResolverRegistry,
  type AnimalStatusResult,
  type AnimalStatusResultSuccess,
  type AnimalStatusResultError,
  HORSE_STATUS_IDS,
  MINIMUM_FORMULATION_AGE_MONTHS,
} from "../calc/animal-status";

//==========================================================================================//
//  Types                                                                                   //
//==========================================================================================//

type E2EExpectedOutcome =
  | {
      readonly kind: "success";
      readonly statusId: string;
      readonly reason: string;
    }
  | {
      readonly kind: "rejected";
      readonly errorCode: string;
      readonly reason: string;
    }
  | {
      readonly kind: "insufficient_information";
      readonly errorCode: string;
      readonly reason: string;
    };

type E2EOutcomeClassification =
  | "passed"
  | "rejected"
  | "insufficient_information"
  | "unexpected_failure";

interface E2ETestCase {
  readonly id: string;
  readonly input: Record<string, unknown>;
  readonly category:
    | "growing"
    | "worker"
    | "maintained"
    | "breeder"
    | "invalid";
  readonly expectedStatusId?: string;
  readonly expected?: E2EExpectedOutcome;
}

interface E2EResult {
  readonly caseId: string;
  readonly input: Record<string, unknown>;
  readonly result: AnimalStatusResult;
  readonly expected?: E2EExpectedOutcome;
  readonly classification: E2EOutcomeClassification;
  readonly classificationReason: string;
  readonly executedAt: string;
}

interface E2EUnexpectedFailure {
  readonly caseId: string;
  readonly input: Record<string, unknown>;
  readonly expected?: E2EExpectedOutcome;
  readonly actual: AnimalStatusResult;
  readonly reason: string;
}

interface E2ECoverageEntry {
  readonly statusId: string;
  readonly caseIds: string[];
  readonly inputExamples: Record<string, unknown>[];
}

interface E2ERunReport {
  readonly metadata: {
    readonly runId: string;
    readonly timestamp: string;
    readonly species: string;
    readonly totalCases: number;
    readonly durationMs: number;
  };
  readonly results: readonly E2EResult[];
  readonly coverage: readonly E2ECoverageEntry[];
  readonly unreachable: readonly string[];
  readonly unexpectedFailures: readonly E2EUnexpectedFailure[];
  readonly verdict: "pass" | "fail" | "incomplete";
  readonly summary: {
    readonly total: number;
    readonly passed: number;
    readonly failed: number;
    readonly rejected: number;
    readonly insufficientInformation: number;
    readonly uniqueStatuses: number;
    readonly expectedStatuses: number;
    readonly missingStatuses: number;
  };
}

//==========================================================================================//
//  Constants                                                                               //
//==========================================================================================//

const SPECIES = "horse";
const SEASONS: readonly string[] = ["summer", "winter"];
const WEIGHTS: readonly number[] = [100, 300, 500, 600];
const AGES_GROWING: readonly number[] = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  22, 23, 24,
];
const AGES_ADULT: readonly number[] = [25, 26, 30, 40, 60, 120];
const WORK_INTENSITIES: readonly string[] = [
  "light",
  "moderate",
  "heavy",
  "very_heavy",
];
const GROWING_13_18_INTENSITIES: readonly string[] = ["light", "moderate"];
const MAINTENANCE_LEVELS: readonly string[] = ["minimum", "average", "high"];
const PREGNANCY_MONTHS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const LACTATION_MONTHS: readonly number[] = [1, 2, 3, 4, 5, 6];
const MAX_CASES = 5000;

// Expected horse statuses (canonical inventory from requirements.json)
const EXPECTED_HORSE_STATUSES: readonly string[] = [
  "adult_average",
  "adult_high",
  "adult_minimum",
  "growing_12m",
  "growing_18m",
  "growing_18m_light",
  "growing_18m_moderate",
  "growing_24m",
  "growing_24m_heavy",
  "growing_24m_light",
  "growing_24m_moderate",
  "growing_24m_very_heavy",
  "growing_4m",
  "growing_6m",
  "lactating_1m",
  "lactating_2m",
  "lactating_3m",
  "lactating_4m",
  "lactating_5m",
  "lactating_6m",
  "pregnant_10m",
  "pregnant_11m",
  "pregnant_1m",
  "pregnant_2m",
  "pregnant_3m",
  "pregnant_4m",
  "pregnant_5m",
  "pregnant_6m",
  "pregnant_7m",
  "pregnant_8m",
  "pregnant_9m",
  "stallions_breeding",
  "stallions_nonbreeding",
  "working_heavy",
  "working_light",
  "working_moderate",
  "working_very_heavy",
];

//==========================================================================================//
//  Explicit Expected Outcomes                                                              //
//==========================================================================================//

function expectSuccess(statusId: string): E2EExpectedOutcome {
  return {
    kind: "success",
    statusId,
    reason: `Expected successful resolution to status "${statusId}".`,
  };
}

function expectRejected(errorCode: string, reason: string): E2EExpectedOutcome {
  return { kind: "rejected", errorCode, reason };
}

function expectInsufficientInformation(reason: string): E2EExpectedOutcome {
  return {
    kind: "insufficient_information",
    errorCode: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
    reason,
  };
}

//==========================================================================================//
//  Parameter Combination Generator                                                         //
//==========================================================================================//

function generateGrowingCases(): E2ETestCase[] {
  const cases: E2ETestCase[] = [];
  let counter = 0;

  for (const age of AGES_GROWING) {
    for (const season of SEASONS) {
      for (const weight of WEIGHTS) {
        const baseInput = {
          species: SPECIES,
          season,
          weightKg: weight,
          ageInMonths: age,
        };

        if (age < MINIMUM_FORMULATION_AGE_MONTHS) {
          // Ages 0-3: below the shared minimum formulation age.
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: { ...baseInput },
            category: "growing",
            expected: expectRejected(
              AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
              `Age ${age} months is below the shared ${MINIMUM_FORMULATION_AGE_MONTHS}-month formulation minimum.`,
            ),
          });
        } else if (age <= 12) {
          // Ages 4-12: no workIntensity needed.
          const statusId =
            age <= 4 ? "growing_4m" : age <= 6 ? "growing_6m" : "growing_12m";
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: { ...baseInput },
            category: "growing",
            expected: expectSuccess(statusId),
          });
        } else if (age <= 18) {
          // Ages 13-18: bare growing_18m (no workIntensity) plus light/moderate variants
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: { ...baseInput },
            category: "growing",
            expected: expectSuccess("growing_18m"),
          });
          for (const wi of GROWING_13_18_INTENSITIES) {
            counter++;
            cases.push({
              id: `case-${String(counter).padStart(5, "0")}`,
              input: { ...baseInput, workIntensity: wi },
              category: "growing",
              expected: expectSuccess(`growing_18m_${wi}`),
            });
          }
        } else if (age === 24) {
          // Age 24: no workIntensity.
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: { ...baseInput },
            category: "growing",
            expected: expectSuccess("growing_24m"),
          });
        } else {
          // Ages 19-23: workIntensity light/moderate/heavy/very_heavy
          for (const wi of WORK_INTENSITIES) {
            counter++;
            cases.push({
              id: `case-${String(counter).padStart(5, "0")}`,
              input: { ...baseInput, workIntensity: wi },
              category: "growing",
              expected: expectSuccess(`growing_24m_${wi}`),
            });
          }
        }

        if (counter >= MAX_CASES) return cases;
      }
    }
  }

  return cases;
}

function generateWorkerCases(): E2ETestCase[] {
  const cases: E2ETestCase[] = [];
  let counter = 0;

  for (const age of AGES_ADULT) {
    for (const wi of WORK_INTENSITIES) {
      for (const season of SEASONS) {
        for (const weight of WEIGHTS) {
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: {
              species: SPECIES,
              season,
              weightKg: weight,
              ageInMonths: age,
              productionCategory: "worker",
              workIntensity: wi,
            },
            category: "worker",
            expected: expectSuccess(`working_${wi}`),
          });
          if (counter >= MAX_CASES) return cases;
        }
      }
    }
  }

  return cases;
}

function generateMaintainedCases(): E2ETestCase[] {
  const cases: E2ETestCase[] = [];
  let counter = 0;

  for (const age of AGES_ADULT) {
    for (const ml of MAINTENANCE_LEVELS) {
      for (const season of SEASONS) {
        for (const weight of WEIGHTS) {
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: {
              species: SPECIES,
              season,
              weightKg: weight,
              ageInMonths: age,
              productionCategory: "maintained",
              maintenanceLevel: ml,
            },
            category: "maintained",
            expected: expectSuccess(`adult_${ml}`),
          });
          if (counter >= MAX_CASES) return cases;
        }
      }
    }
  }

  return cases;
}

function generateBreederMaleCases(): E2ETestCase[] {
  const cases: E2ETestCase[] = [];
  let counter = 0;

  for (const age of AGES_ADULT) {
    for (const isBreeding of [true, false]) {
      for (const season of SEASONS) {
        for (const weight of WEIGHTS) {
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: {
              species: SPECIES,
              season,
              weightKg: weight,
              ageInMonths: age,
              sex: "male",
              productionCategory: "breeder",
              isBreeding,
            },
            category: "breeder",
            expected: expectSuccess(
              isBreeding ? "stallions_breeding" : "stallions_nonbreeding",
            ),
          });
          if (counter >= MAX_CASES) return cases;
        }
      }
    }
  }

  return cases;
}

function generateBreederFemaleCases(): E2ETestCase[] {
  const cases: E2ETestCase[] = [];
  let counter = 0;

  for (const age of AGES_ADULT) {
    // Pregnant cases
    for (const pm of PREGNANCY_MONTHS) {
      for (const season of SEASONS) {
        for (const weight of WEIGHTS) {
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: {
              species: SPECIES,
              season,
              weightKg: weight,
              ageInMonths: age,
              sex: "female",
              productionCategory: "breeder",
              pregnancyMonth: pm,
            },
            category: "breeder",
            expected: expectSuccess(`pregnant_${pm}m`),
          });
          if (counter >= MAX_CASES) return cases;
        }
      }
    }

    // Lactating cases
    for (const lm of LACTATION_MONTHS) {
      for (const season of SEASONS) {
        for (const weight of WEIGHTS) {
          counter++;
          cases.push({
            id: `case-${String(counter).padStart(5, "0")}`,
            input: {
              species: SPECIES,
              season,
              weightKg: weight,
              ageInMonths: age,
              sex: "female",
              productionCategory: "breeder",
              lactationMonth: lm,
            },
            category: "breeder",
            expected: expectSuccess(`lactating_${lm}m`),
          });
          if (counter >= MAX_CASES) return cases;
        }
      }
    }
  }

  return cases;
}

function generateInvalidCases(): E2ETestCase[] {
  const cases: E2ETestCase[] = [];
  let counter = 0;

  // Missing ageInMonths
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: { species: SPECIES, season: "summer", weightKg: 500 },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
      "ageInMonths is a required horse parameter.",
    ),
  });

  // Negative age
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: -1,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Horse age must be non-negative.",
    ),
  });

  // Zero weight
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: { species: SPECIES, season: "summer", weightKg: 0, ageInMonths: 6 },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Weight must be greater than zero.",
    ),
  });

  // Negative weight
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: -100,
      ageInMonths: 6,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Weight must be greater than zero.",
    ),
  });

  // Invalid sex
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      sex: "invalid",
      productionCategory: "worker",
      workIntensity: "light",
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Horse sex must be one of male, female, or gelding.",
    ),
  });

  // Invalid season
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "spring",
      weightKg: 500,
      ageInMonths: 6,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Season must be summer or winter.",
    ),
  });

  // Unknown species
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: "cattle",
      season: "summer",
      weightKg: 500,
      ageInMonths: 6,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.UNREGISTERED_SPECIES,
      "Only horse is a registered species; cattle must be rejected without a horse fallback.",
    ),
  });

  // Male pregnant
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      sex: "male",
      productionCategory: "breeder",
      pregnancyMonth: 5,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      "Male horses cannot be pregnant.",
    ),
  });

  // Female stallion breeding
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      sex: "female",
      productionCategory: "breeder",
      breedingStatus: "breeding",
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      "Female horses cannot receive stallion breeding status.",
    ),
  });

  // Pregnancy month 12 (out of range)
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      sex: "female",
      productionCategory: "breeder",
      pregnancyMonth: 12,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Pregnancy month must be between 1 and 11.",
    ),
  });

  // Lactation month 7 (out of range)
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      sex: "female",
      productionCategory: "breeder",
      lactationMonth: 7,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Lactation month must be between 1 and 6.",
    ),
  });

  // WorkIntensity for growing age exactly 24 (not applicable)
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 24,
      workIntensity: "light",
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      "workIntensity is not applicable to growing horses aged exactly 24 months.",
    ),
  });

  // Adult without productionCategory
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
    },
    category: "invalid",
    expected: expectInsufficientInformation(
      "Adult horse requires productionCategory (worker/maintained/breeder), which cannot be derived from the six-field contract.",
    ),
  });

  // Worker without workIntensity
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      productionCategory: "worker",
    },
    category: "invalid",
    expected: expectInsufficientInformation(
      "Worker pathway requires workIntensity, which cannot be derived from the six-field contract.",
    ),
  });

  // Maintained without maintenanceLevel
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      productionCategory: "maintained",
    },
    category: "invalid",
    expected: expectInsufficientInformation(
      "Maintained pathway requires maintenanceLevel, which cannot be derived from the six-field contract.",
    ),
  });

  // Breeder male without isBreeding
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      sex: "male",
      productionCategory: "breeder",
    },
    category: "invalid",
    expected: expectInsufficientInformation(
      "Male breeder pathway requires isBreeding, which cannot be derived from the six-field contract.",
    ),
  });

  // Breeder female without reproductive month
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: 30,
      sex: "female",
      productionCategory: "breeder",
    },
    category: "invalid",
    expected: expectInsufficientInformation(
      "Female breeder pathway requires pregnancyMonth or lactationMonth, which cannot be derived from the six-field contract.",
    ),
  });

  // Non-finite weight
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: Infinity,
      ageInMonths: 6,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Weight must be a finite number.",
    ),
  });

  // Non-finite age
  counter++;
  cases.push({
    id: `case-${String(counter).padStart(5, "0")}`,
    input: {
      species: SPECIES,
      season: "summer",
      weightKg: 500,
      ageInMonths: NaN,
    },
    category: "invalid",
    expected: expectRejected(
      AnimalStatusErrorCode.INVALID_PARAMETERS,
      "Age must be a finite number.",
    ),
  });

  return cases;
}

function generateAllCases(): E2ETestCase[] {
  const cases: E2ETestCase[] = [];

  const growing = generateGrowingCases();
  const worker = generateWorkerCases();
  const maintained = generateMaintainedCases();
  const breederMale = generateBreederMaleCases();
  const breederFemale = generateBreederFemaleCases();
  const invalid = generateInvalidCases();

  cases.push(
    ...growing,
    ...worker,
    ...maintained,
    ...breederMale,
    ...breederFemale,
    ...invalid,
  );

  // Renumber all cases with globally unique sequential IDs
  for (let i = 0; i < cases.length; i++) {
    cases[i] = {
      ...cases[i]!,
      id: `case-${String(i + 1).padStart(5, "0")}`,
    };
  }

  return cases;
}

//==========================================================================================//
//  E2E Execution Engine                                                                    //
//==========================================================================================//

const INFERRED_REJECTION_CODES: ReadonlySet<string> = new Set([
  AnimalStatusErrorCode.INVALID_PARAMETERS,
  AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
  AnimalStatusErrorCode.INVALID_STATUS_RESULT,
  AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
]);

function inferExpectedOutcome(
  result: AnimalStatusResult,
): E2EExpectedOutcome | undefined {
  if (result.success) {
    return {
      kind: "success",
      statusId: result.statusId,
      reason:
        "No explicit expectation supplied; inferred from successful resolution.",
    };
  }
  if (result.code === AnimalStatusErrorCode.INSUFFICIENT_INFORMATION) {
    return {
      kind: "insufficient_information",
      errorCode: result.code,
      reason:
        "No explicit expectation supplied; inferred from INSUFFICIENT_INFORMATION result.",
    };
  }
  if (INFERRED_REJECTION_CODES.has(result.code)) {
    return {
      kind: "rejected",
      errorCode: result.code,
      reason:
        "No explicit expectation supplied; inferred from validation rejection code.",
    };
  }
  // Deliberately do not infer UNREGISTERED_SPECIES or unknown codes as expected
  // rejections. Callers must declare those expectations explicitly.
  return undefined;
}

function evaluateResult(
  testCase: E2ETestCase,
  result: AnimalStatusResult,
): Pick<E2EResult, "expected" | "classification" | "classificationReason"> {
  const expected = testCase.expected ?? inferExpectedOutcome(result);
  if (!expected) {
    const actualLabel = result.success
      ? `success (${result.statusId})`
      : result.code;
    return {
      classification: "unexpected_failure",
      classificationReason: `No explicit expectation declared and result "${actualLabel}" cannot be inferred as an expected outcome.`,
    };
  }

  const unexpected = (reason: string) => ({
    expected,
    classification: "unexpected_failure" as const,
    classificationReason: reason,
  });

  if (expected.kind === "success") {
    if (!result.success) {
      return unexpected(
        `Expected success "${expected.statusId}" but received ${result.code}: ${result.message}`,
      );
    }
    if (result.statusId !== expected.statusId) {
      return unexpected(
        `Expected status "${expected.statusId}" but received "${result.statusId}".`,
      );
    }
    return {
      expected,
      classification: "passed",
      classificationReason: expected.reason,
    };
  }

  if (expected.kind === "rejected") {
    if (result.success) {
      return unexpected(
        `Expected rejection "${expected.errorCode}" but resolved to status "${result.statusId}".`,
      );
    }
    if (result.code !== expected.errorCode) {
      return unexpected(
        `Expected rejection "${expected.errorCode}" but received "${result.code}": ${result.message}`,
      );
    }
    return {
      expected,
      classification: "rejected",
      classificationReason: expected.reason,
    };
  }

  if (result.success) {
    return unexpected(
      `Expected insufficient information "${expected.errorCode}" but resolved to status "${result.statusId}".`,
    );
  }
  if (result.code !== expected.errorCode) {
    return unexpected(
      `Expected insufficient information "${expected.errorCode}" but received "${result.code}": ${result.message}`,
    );
  }
  return {
    expected,
    classification: "insufficient_information",
    classificationReason: expected.reason,
  };
}

function executeCase(testCase: E2ETestCase): E2EResult {
  const result = resolveAnimalStatus(testCase.input);
  const evaluation = evaluateResult(testCase, result);
  return {
    caseId: testCase.id,
    input: { ...testCase.input },
    result,
    ...evaluation,
    executedAt: new Date().toISOString(),
  };
}

function runE2ESuite(testCases: readonly E2ETestCase[]): E2ERunReport {
  const startTime = Date.now();
  const runId = `e2e-${Date.now()}`;
  const timestamp = new Date().toISOString();

  const results: E2EResult[] = [];
  for (const testCase of testCases) {
    results.push(executeCase(testCase));
  }

  const durationMs = Date.now() - startTime;

  // Build coverage map
  const coverageMap = new Map<
    string,
    { caseIds: string[]; inputExamples: Record<string, unknown>[] }
  >();
  const unreachable = new Set<string>(EXPECTED_HORSE_STATUSES);

  let passed = 0;
  let failed = 0;
  let rejected = 0;
  let insufficientInformation = 0;
  const uniqueStatuses = new Set<string>();
  const unexpectedFailures: E2EUnexpectedFailure[] = [];

  for (const execution of results) {
    const result = execution.result;
    if (result.success) {
      uniqueStatuses.add(result.statusId);
      unreachable.delete(result.statusId);

      const existing = coverageMap.get(result.statusId);
      if (existing) {
        existing.caseIds.push(execution.caseId);
        if (existing.inputExamples.length < 3) {
          existing.inputExamples.push(execution.input);
        }
      } else {
        coverageMap.set(result.statusId, {
          caseIds: [execution.caseId],
          inputExamples: [execution.input],
        });
      }
    }

    switch (execution.classification) {
      case "passed":
        passed++;
        break;
      case "rejected":
        rejected++;
        break;
      case "insufficient_information":
        insufficientInformation++;
        break;
      case "unexpected_failure":
        failed++;
        unexpectedFailures.push({
          caseId: execution.caseId,
          input: execution.input,
          expected: execution.expected,
          actual: result,
          reason: execution.classificationReason,
        });
        break;
    }
  }

  const coverage: E2ECoverageEntry[] = Array.from(coverageMap.entries()).map(
    ([statusId, data]) => ({
      statusId,
      caseIds: data.caseIds,
      inputExamples: data.inputExamples,
    }),
  );

  coverage.sort((a, b) => a.statusId.localeCompare(b.statusId));

  const summary = {
    total: results.length,
    passed,
    failed,
    rejected,
    insufficientInformation,
    uniqueStatuses: uniqueStatuses.size,
    expectedStatuses: EXPECTED_HORSE_STATUSES.length,
    missingStatuses: unreachable.size,
  };

  const verdict: E2ERunReport["verdict"] =
    failed > 0 ? "fail" : unreachable.size > 0 ? "incomplete" : "pass";

  return {
    metadata: {
      runId,
      timestamp,
      species: SPECIES,
      totalCases: testCases.length,
      durationMs,
    },
    results,
    coverage,
    unreachable: Array.from(unreachable).sort(),
    unexpectedFailures,
    verdict,
    summary,
  };
}

//==========================================================================================//
//  TUI Reporting                                                                           //
//==========================================================================================//

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function printHeader() {
  console.clear();
  console.log(
    chalk.bold.cyan(
      "╔════════════════════════════════════════════════════════════╗",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "║   ANIMAL STATUS — EXHAUSTIVE E2E TEST RUNNER & REPORTER   ║",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "╚════════════════════════════════════════════════════════════╝",
    ),
  );
  console.log();
  console.log(chalk.gray("Species:") + " " + chalk.bold(SPECIES));
  console.log(chalk.gray("Production function:") + " resolveAnimalStatus()");
  console.log(
    chalk.gray("Mode:") + " Exhaustive parameter combination generation",
  );
  console.log();
}

function printSummary(report: E2ERunReport) {
  const { summary, metadata } = report;

  console.log(
    chalk.bold.cyan(
      "┌────────────────────────────────────────────────────────────┐",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "│                    EXECUTION SUMMARY                       │",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "└────────────────────────────────────────────────────────────┘",
    ),
  );
  console.log();
  console.log(`  ${chalk.bold("Run ID:")}        ${metadata.runId}`);
  console.log(`  ${chalk.bold("Timestamp:")}   ${metadata.timestamp}`);
  console.log(`  ${chalk.bold("Species:")}       ${metadata.species}`);
  console.log(`  ${chalk.bold("Duration:")}      ${metadata.durationMs} ms`);
  console.log();
  console.log(`  ${chalk.bold("Total cases:")}     ${summary.total}`);
  console.log(`  ${chalk.green("Passed:")}          ${summary.passed}`);
  console.log(`  ${chalk.yellow("Rejected:")}        ${summary.rejected}`);
  console.log(
    `  ${chalk.cyan("Insufficient info:")} ${summary.insufficientInformation}`,
  );
  console.log(`  ${chalk.red("Unexpected failures:")} ${summary.failed}`);
  console.log();
  console.log(`  ${chalk.bold("Unique statuses:")} ${summary.uniqueStatuses}`);
  console.log(
    `  ${chalk.bold("Expected:")}        ${summary.expectedStatuses}`,
  );
  console.log(`  ${chalk.bold("Missing:")}         ${summary.missingStatuses}`);
  console.log();
}

function printUnexpectedFailures(report: E2ERunReport) {
  if (report.unexpectedFailures.length === 0) {
    console.log(chalk.bold.green("  No unexpected failures."));
    console.log();
    return;
  }

  console.log(
    chalk.bold.cyan(
      "┌────────────────────────────────────────────────────────────┐",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "│               UNEXPECTED FAILURE DETAILS                   │",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "└────────────────────────────────────────────────────────────┘",
    ),
  );
  console.log();

  for (const failure of report.unexpectedFailures) {
    console.log(chalk.bold.red(`  [FAIL] ${failure.caseId}`));
    console.log(`    Input:    ${JSON.stringify(failure.input)}`);
    console.log(`    Expected: ${JSON.stringify(failure.expected ?? null)}`);
    if (failure.actual.success) {
      console.log(
        `    Actual:   SUCCESS statusId="${failure.actual.statusId}"`,
      );
    } else {
      console.log(
        `    Actual:   ERROR code="${failure.actual.code}" message="${failure.actual.message}"`,
      );
    }
    console.log(`    Reason:   ${failure.reason}`);
    console.log();
  }
}

function printCoverageReport(report: E2ERunReport) {
  console.log(
    chalk.bold.cyan(
      "┌────────────────────────────────────────────────────────────┐",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "│                 HORSE STATUS COVERAGE                      │",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "└────────────────────────────────────────────────────────────┘",
    ),
  );
  console.log();

  const coverageByStatus = new Map(report.coverage.map((c) => [c.statusId, c]));

  for (const expectedStatus of EXPECTED_HORSE_STATUSES) {
    const entry = coverageByStatus.get(expectedStatus);
    if (entry) {
      console.log(chalk.green(`  [PASS] ${expectedStatus}`));
      console.log(`         Cases: ${entry.caseIds.join(", ")}`);
      console.log(
        `         Example input: ${JSON.stringify(entry.inputExamples[0])}`,
      );
    } else {
      console.log(chalk.red(`  [UNREACHABLE] ${expectedStatus}`));
      console.log(`         No valid input combination produced this status.`);
    }
    console.log();
  }
}

function printDetailedTable(report: E2ERunReport, limit: number = 50) {
  console.log(
    chalk.bold.cyan(
      "┌────────────────────────────────────────────────────────────┐",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "│              DETAILED EXECUTION RESULTS                    │",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "└────────────────────────────────────────────────────────────┘",
    ),
  );
  console.log();

  const displayResults = report.results.slice(0, limit);

  for (const result of displayResults) {
    const isSuccess = result.result.success;
    const statusColor =
      result.classification === "passed"
        ? chalk.green
        : result.classification === "unexpected_failure"
          ? chalk.red
          : chalk.yellow;
    const statusText =
      result.classification === "passed" && result.result.success
        ? `PASSED: ${result.result.statusId}`
        : result.classification === "rejected" && !result.result.success
          ? `REJECTED: ${result.result.code}`
          : result.classification === "insufficient_information" &&
              !result.result.success
            ? `INSUFFICIENT INFORMATION: ${result.result.code}`
            : `UNEXPECTED FAILURE: ${result.classificationReason}`;

    console.log(
      `  ${statusColor(chalk.bold(result.caseId) + ` — ${statusText}`)}`,
    );
    console.log(`    Input: ${JSON.stringify(result.input)}`);
    if (!isSuccess && "message" in result.result) {
      console.log(`    Error: ${result.result.message}`);
    }
    console.log();
  }

  if (report.results.length > limit) {
    console.log(
      chalk.gray(
        `  ... and ${report.results.length - limit} more cases (use --json for full report)`,
      ),
    );
    console.log();
  }
}

function printUnreachable(report: E2ERunReport) {
  if (report.unreachable.length === 0) {
    console.log(chalk.bold.green("  All expected statuses are reachable!"));
    console.log();
    return;
  }

  console.log(
    chalk.bold.cyan(
      "┌────────────────────────────────────────────────────────────┐",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "│              UNREACHABLE STATUS REPORT                     │",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "└────────────────────────────────────────────────────────────┘",
    ),
  );
  console.log();

  for (const statusId of report.unreachable) {
    console.log(chalk.red(`  [UNREACHABLE] ${statusId}`));
    console.log(`         No valid input combination produced this status.`);
    console.log();
  }
}

//==========================================================================================//
//  JSON Export                                                                             //
//==========================================================================================//

async function exportJsonReport(
  report: E2ERunReport,
  filepath: string,
): Promise<void> {
  const fs = await import("fs");
  fs.writeFileSync(filepath, JSON.stringify(report, null, 2));
  console.log(chalk.green(`  JSON report exported to: ${filepath}`));
}

//==========================================================================================//
//  Main                                                                                   //
//==========================================================================================//

async function main() {
  const args = process.argv.slice(2);
  const opts: {
    species?: string;
    allSpecies?: boolean;
    coverage?: boolean;
    json?: boolean;
    limit?: number;
    output?: string;
    summaryOnly?: boolean;
  } = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--species" && i + 1 < args.length) {
      opts.species = args[++i];
    } else if (arg === "--all-species") {
      opts.allSpecies = true;
    } else if (arg === "--coverage") {
      opts.coverage = true;
    } else if (arg === "--json") {
      opts.json = true;
    } else if (arg === "--limit" && i + 1 < args.length) {
      opts.limit = parseInt(args[++i]!, 10);
    } else if (arg === "--output" && i + 1 < args.length) {
      opts.output = args[++i];
    } else if (arg === "--summary-only" || arg === "-s") {
      opts.summaryOnly = true;
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: tsx scripts/animal-status-e2e-runner.ts [options]");
      console.log();
      console.log("Options:");
      console.log(
        "  --species <id>      Test specific species (default: horse)",
      );
      console.log("  --all-species       Test all registered species");
      console.log("  --coverage          Show detailed coverage report");
      console.log("  --json              Export JSON report");
      console.log("  --limit <n>         Limit displayed cases in TUI");
      console.log("  --output <path>     JSON output file path");
      console.log(
        "  --summary-only, -s  Skip per-case detail table (summary + JSON only)",
      );
      console.log("  --help, -h          Show this help");
      rl.close();
      return;
    }
  }

  printHeader();

  // Generate cases
  console.log(chalk.gray("Generating parameter combinations..."));
  const testCases = generateAllCases();
  console.log(chalk.gray(`  Generated ${testCases.length} test cases.`));
  console.log();

  // Apply limit if specified
  const casesToRun = opts.limit ? testCases.slice(0, opts.limit) : testCases;

  // Execute
  console.log(chalk.gray("Executing E2E test suite..."));
  const report = runE2ESuite(casesToRun);
  console.log(
    chalk.gray(
      `  Executed ${report.results.length} cases in ${report.metadata.durationMs} ms.`,
    ),
  );
  console.log();

  // Display summary
  printSummary(report);

  // Display coverage
  if (opts.coverage) {
    printCoverageReport(report);
  } else {
    // Brief coverage
    console.log(
      chalk.bold.cyan(
        "┌────────────────────────────────────────────────────────────┐",
      ),
    );
    console.log(
      chalk.bold.cyan(
        "│                 STATUS COVERAGE (BRIEF)                    │",
      ),
    );
    console.log(
      chalk.bold.cyan(
        "└────────────────────────────────────────────────────────────┘",
      ),
    );
    console.log();
    console.log(
      `  ${chalk.green("Reachable:")}   ${report.summary.uniqueStatuses} / ${report.summary.expectedStatuses}`,
    );
    console.log(
      `  ${chalk.red("Unreachable:")} ${report.summary.missingStatuses}`,
    );
    if (report.unreachable.length > 0) {
      console.log(`  Missing: ${report.unreachable.join(", ")}`);
    }
    console.log();
  }

  // Display unreachable report
  printUnreachable(report);

  // Display unexpected failure diagnostics
  printUnexpectedFailures(report);

  // Display detailed table
  if (!opts.summaryOnly) {
    const displayLimit = opts.limit ?? 30;
    printDetailedTable(report, displayLimit);
  }

  // JSON export
  if (opts.json || opts.output) {
    const outputPath =
      opts.output || `reports/animal-status-e2e-${report.metadata.runId}.json`;
    await exportJsonReport(report, outputPath);
  }

  console.log(
    chalk.bold.cyan(
      "┌────────────────────────────────────────────────────────────┐",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "│                      RUN COMPLETE                          │",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "└────────────────────────────────────────────────────────────┘",
    ),
  );
  console.log();

  if (report.verdict === "pass") {
    console.log(
      chalk.bold.green(
        `  VERDICT: PASS — all ${report.summary.total} cases matched expected outcomes and all ${report.summary.expectedStatuses} statuses are reachable.`,
      ),
    );
  } else if (report.verdict === "incomplete") {
    console.log(
      chalk.bold.yellow(
        `  VERDICT: INCOMPLETE — no unexpected failures, but ${report.summary.missingStatuses} expected status(es) are unreachable.`,
      ),
    );
  } else {
    console.log(
      chalk.bold.red(
        `  VERDICT: FAIL — ${report.summary.failed} unexpected failure(s) detected (coverage alone does not determine success).`,
      ),
    );
  }
  console.log();

  if (report.verdict !== "pass") {
    process.exitCode = 1;
  }

  rl.close();
}

// Handle unhandled errors
process.on("unhandledRejection", (reason) => {
  console.error(chalk.red("Unhandled rejection:"), reason);
  process.exit(1);
});

// Export functions for testing and reuse
export {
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
  type E2EExpectedOutcome,
  type E2EOutcomeClassification,
  type E2EUnexpectedFailure,
  EXPECTED_HORSE_STATUSES,
};

if ((import.meta as ImportMeta & { main?: boolean }).main) {
  main();
}
