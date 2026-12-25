//==========================================================================================//
//  Business Input Validation — Pipeline Tests                                              //
//  Staged pre-calculation validation pipeline: input structure → animal status → feed     //
//  eligibility → validated output. Guards downstream calculation entry points.             //
//==========================================================================================//

import { describe, expect, it, vi, beforeEach } from "vitest";

import {
  validateBusinessInput,
  validateAndCalculateDailyFeedIntake,
  validateAndFormulate,
  type PipelineInput,
  type PipelineResult,
} from "../calc/validation/business-input";
import {
  validateFeedEligibility,
  evaluateCandidateFeeds,
  FeedValidationErrorCode,
} from "../calc/validation/business-input/feed";
import {
  HorseValidationErrorCode,
  ValidationErrorCode,
} from "../calc/validation/business-input/codes";

// -----------------------------------------------------------------------------
// Mock downstream calculation entry points (guarded adapters must not call
// them on validation failure; on success they are invoked exactly once)
// -----------------------------------------------------------------------------

vi.mock("../calc/consumption/workflow", () => ({
  dailyFeedIntake: vi.fn(),
}));

vi.mock("../calc/main", () => ({
  formulate: vi.fn(
    async () =>
      ({
        rows: [],
        feedAmounts: {},
        minerals: {},
        totals: { cp_kg: 0, de_mcal: 0, ca_g: 0, p_g: 0, dm_kg: 0 },
        status: "Optimal",
        meta: {
          forageFraction: 0,
          concentrateFraction: 0,
          mineralFraction: 0,
          warnings: [],
        },
      }) as any,
  ),
}));

import { dailyFeedIntake } from "../calc/consumption/workflow";
import { formulate } from "../calc/main";

//==========================================================================================//
//  Test helpers                                                                            //
//==========================================================================================//

function isOk<T>(
  result: PipelineResult<T>,
): Extract<PipelineResult<T>, { valid: true }>["value"] {
  expect(result.valid).toBe(true);
  if (!result.valid) throw new Error("Expected ok result");
  return result.value as Extract<PipelineResult<T>, { valid: true }>["value"];
}

function isFail(result: PipelineResult<unknown>): void {
  expect(result.valid).toBe(false);
  if (result.valid) throw new Error("Expected fail result");
}

function getIssueCodes(result: PipelineResult<unknown>): string[] {
  if (result.valid) return [];
  return result.issues.map((i) => i.code);
}

function getIssuePaths(result: PipelineResult<unknown>): string[] {
  if (result.valid) return [];
  return result.issues.map((i) => i.path.join("."));
}

// Canonical test feeds (from data/horse/feeds.json)
const ROUGHAGE_FEED = "alfalfa_hay_early_bloom"; // type: "roughage"
const ENERGY_FEED = "barley_grain"; // type: "energy"
const PROTEIN_FEED = "cotton_seeds"; // type: "protein"
const MINERAL_FEED = "limestone"; // type: "mineral_calcium"

// Canonical statuses with known proportions
const ADULT_MINIMUM = "adult_minimum"; // conc=0, hay=100
const ADULT_AVERAGE = "adult_average"; // conc=0, hay=100
const ADULT_HIGH = "adult_high"; // conc=10, hay=90
const PREGNANT_1M = "pregnant_1m"; // conc=0, hay=100
const WORKING_HEAVY = "working_heavy"; // conc=65, hay=35

// Statuses with CONFIG_MISSING due to stallion/stallions mismatch
const STALLIONS_BREEDING = "stallions_breeding";

//==========================================================================================//
//  PIPELINE INPUT — VALID BASE                                                             //
//==========================================================================================//

function baseInput(overrides: Partial<PipelineInput> = {}): PipelineInput {
  return {
    species: "horse",
    statusId: ADULT_HIGH,
    parameters: {
      ageInMonths: 60,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    },
    feedIds: [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED],
    ...overrides,
  };
}

//==========================================================================================//
//  STAGE A — INPUT STRUCTURE                                                               //
//==========================================================================================//

describe("Pipeline — Stage A: Input Structure", () => {
  it("empty species → PIPELINE_INVALID_INPUT_STRUCTURE", () => {
    const result = validateBusinessInput(baseInput({ species: "" }));
    isFail(result);
    expect(getIssueCodes(result)).toContain("PIPELINE_INVALID_INPUT_STRUCTURE");
    expect(getIssuePaths(result)).toContain("species");
  });

  it("empty statusId → PIPELINE_INVALID_INPUT_STRUCTURE", () => {
    const result = validateBusinessInput(baseInput({ statusId: "" }));
    isFail(result);
    expect(getIssueCodes(result)).toContain("PIPELINE_INVALID_INPUT_STRUCTURE");
    expect(getIssuePaths(result)).toContain("statusId");
  });

  it("non-object parameters → PIPELINE_INVALID_INPUT_STRUCTURE", () => {
    const result = validateBusinessInput(
      baseInput({ parameters: null as any }),
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain("PIPELINE_INVALID_INPUT_STRUCTURE");
    expect(getIssuePaths(result)).toContain("parameters");
  });

  it("array parameters → PIPELINE_INVALID_INPUT_STRUCTURE", () => {
    const result = validateBusinessInput(baseInput({ parameters: [] as any }));
    isFail(result);
    expect(getIssueCodes(result)).toContain("PIPELINE_INVALID_INPUT_STRUCTURE");
  });

  it("non-array feedIds → PIPELINE_INVALID_INPUT_STRUCTURE", () => {
    const result = validateBusinessInput(
      baseInput({ feedIds: "not_an_array" as any }),
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain("PIPELINE_INVALID_INPUT_STRUCTURE");
    expect(getIssuePaths(result)).toContain("feedIds");
  });

  it("feedIds with non-string entries → PIPELINE_INVALID_INPUT_STRUCTURE", () => {
    const result = validateBusinessInput(
      baseInput({ feedIds: [ROUGHAGE_FEED, 123 as any] }),
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain("PIPELINE_INVALID_INPUT_STRUCTURE");
  });

  it("all structural issues reported together", () => {
    const result = validateBusinessInput(
      baseInput({
        species: "",
        statusId: "",
        parameters: null as any,
        feedIds: null as any,
      }),
    );
    isFail(result);
    const codes = getIssueCodes(result);
    expect(
      codes.filter((c) => c === "PIPELINE_INVALID_INPUT_STRUCTURE"),
    ).toHaveLength(4);
  });

  it("valid structure passes Stage A", () => {
    const result = validateBusinessInput(baseInput());
    expect(result.valid).toBe(true);
  });
});

//==========================================================================================//
//  STAGE B — SHORT-CIRCUIT ON ANIMAL STATUS FAILURE                                        //
//==========================================================================================//

describe("Pipeline — Stage B: Short-Circuit on Animal Status Failure", () => {
  it("unknown species → SPECIES_UNKNOWN, feed eligibility not evaluated", () => {
    const result = validateBusinessInput(baseInput({ species: "cattle" }));
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      ValidationErrorCode.SPECIES_UNKNOWN,
    );
    // No feed-specific codes should appear
    expect(getIssueCodes(result)).not.toContain(
      FeedValidationErrorCode.UNKNOWN_FEED_ID,
    );
    expect(getIssueCodes(result)).not.toContain(
      FeedValidationErrorCode.GROUP_NOT_ALLOWED,
    );
  });

  it("known-but-unimplemented species → explicit failure, not success", () => {
    const result = validateBusinessInput(baseInput({ species: "rabbit" }));
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      ValidationErrorCode.SPECIES_KNOWN_BUT_UNIMPLEMENTED,
    );
  });

  it("species with no selectable statuses → SPECIES_NO_SELECTABLE_STATUSES", () => {
    const result = validateBusinessInput(baseInput({ species: "beef" }));
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      ValidationErrorCode.SPECIES_NO_SELECTABLE_STATUSES,
    );
  });

  it("unknown status ID → HORSE_UNKNOWN_STATUS_ID", () => {
    const result = validateBusinessInput(
      baseInput({ statusId: "nonexistent_status" }),
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_UNKNOWN_STATUS_ID,
    );
  });

  it("missing ageInMonths → HORSE_MISSING_REQUIRED_PARAMETER", () => {
    const result = validateBusinessInput(baseInput({ parameters: {} }));
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_MISSING_REQUIRED_PARAMETER,
    );
    expect(getIssuePaths(result)).toContain("ageInMonths");
  });

  it("age below 4 months → HORSE_AGE_BELOW_FORMULATION_MINIMUM", () => {
    const result = validateBusinessInput(
      baseInput({ parameters: { ageInMonths: 2 } }),
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_AGE_BELOW_FORMULATION_MINIMUM,
    );
  });

  it("invalid parameter type → HORSE_INVALID_PARAMETER_TYPE", () => {
    const result = validateBusinessInput(
      baseInput({ parameters: { ageInMonths: "sixty" as any } }),
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
    );
  });

  it("Stage B failure blocks pipeline — result is valid: false", () => {
    const result = validateBusinessInput(
      baseInput({ statusId: "nonexistent_status" }),
    );
    isFail(result);
    expect(result.value).toBeUndefined();
  });
});

//==========================================================================================//
//  STAGE C — FEED ELIGIBILITY (NON-BLOCKING)                                               //
//==========================================================================================//

describe("Pipeline — Stage C: Feed Eligibility", () => {
  it("all eligible feeds → eligibleFeeds contains all, disabledFeeds empty", () => {
    const result = validateBusinessInput(baseInput());
    const ok = isOk(result);
    expect(ok.eligibleFeeds).toEqual([
      ROUGHAGE_FEED,
      ENERGY_FEED,
      PROTEIN_FEED,
    ]);
    expect(ok.disabledFeeds).toEqual([]);
    expect(ok.feedResults).toHaveLength(3);
  });

  it("mixed eligible/disabled → separated correctly", () => {
    // adult_minimum: conc=0, hay=100 → roughage enabled, energy+protein disabled
    const result = validateBusinessInput(
      baseInput({
        statusId: ADULT_MINIMUM,
        feedIds: [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED],
      }),
    );
    const ok = isOk(result);
    expect(ok.eligibleFeeds).toEqual([ROUGHAGE_FEED]);
    expect(ok.disabledFeeds).toEqual([ENERGY_FEED, PROTEIN_FEED]);
  });

  it("zero conc rejects energy and protein with GROUP_NOT_ALLOWED", () => {
    const result = validateBusinessInput(
      baseInput({
        statusId: ADULT_MINIMUM,
        feedIds: [ENERGY_FEED, PROTEIN_FEED],
      }),
    );
    const ok = isOk(result);
    expect(ok.eligibleFeeds).toEqual([]);
    expect(ok.disabledFeeds).toEqual([ENERGY_FEED, PROTEIN_FEED]);
    // Check per-feed results contain GROUP_NOT_ALLOWED
    for (const feedResult of ok.feedResults) {
      expect(feedResult.result.valid).toBe(false);
      expect(getIssueCodes(feedResult.result)).toContain(
        FeedValidationErrorCode.GROUP_NOT_ALLOWED,
      );
    }
  });

  it("unknown feed ID → FEED_UNKNOWN_FEED_ID on that feed's result", () => {
    const result = validateBusinessInput(
      baseInput({ feedIds: [ROUGHAGE_FEED, "nonexistent_feed"] }),
    );
    const ok = isOk(result);
    expect(ok.eligibleFeeds).toEqual([ROUGHAGE_FEED]);
    expect(ok.disabledFeeds).toEqual(["nonexistent_feed"]);
    const unknownResult = ok.feedResults.find(
      (r) => r.feedId === "nonexistent_feed",
    );
    expect(unknownResult).toBeDefined();
    expect(unknownResult!.result.valid).toBe(false);
    expect(getIssueCodes(unknownResult!.result)).toContain(
      FeedValidationErrorCode.UNKNOWN_FEED_ID,
    );
  });

  it("display label as feed ID → FEED_DISPLAY_NAME_NOT_ACCEPTED", () => {
    const result = validateBusinessInput(
      baseInput({ feedIds: ["Alfalfa Hay, Early Bloom"] }),
    );
    const ok = isOk(result);
    expect(ok.disabledFeeds).toEqual(["Alfalfa Hay, Early Bloom"]);
    const displayResult = ok.feedResults.find(
      (r) => r.feedId === "Alfalfa Hay, Early Bloom",
    );
    expect(getIssueCodes(displayResult!.result)).toContain(
      FeedValidationErrorCode.DISPLAY_NAME_NOT_ACCEPTED,
    );
  });

  it("all feeds disabled → pipeline still valid: true", () => {
    // adult_minimum rejects energy + protein + mineral
    const result = validateBusinessInput(
      baseInput({
        statusId: ADULT_MINIMUM,
        feedIds: [ENERGY_FEED, PROTEIN_FEED, MINERAL_FEED],
      }),
    );
    const ok = isOk(result);
    expect(ok.eligibleFeeds).toEqual([]);
    expect(ok.disabledFeeds).toEqual([ENERGY_FEED, PROTEIN_FEED, MINERAL_FEED]);
  });

  it("positive proportions allow all groups", () => {
    const result = validateBusinessInput(
      baseInput({
        statusId: WORKING_HEAVY,
        parameters: {
          ageInMonths: 60,
          productionCategory: "worker",
          workIntensity: "heavy",
        },
        feedIds: [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED],
      }),
    );
    const ok = isOk(result);
    expect(ok.eligibleFeeds).toEqual([
      ROUGHAGE_FEED,
      ENERGY_FEED,
      PROTEIN_FEED,
    ]);
    expect(ok.disabledFeeds).toEqual([]);
  });
});

//==========================================================================================//
//  CONFIGURATION GAPS                                                                      //
//==========================================================================================//

describe("Pipeline — Configuration Gaps", () => {
  it("stallions_breeding → CONFIG_MISSING per feed, pipeline valid", () => {
    const result = validateBusinessInput(
      baseInput({
        statusId: STALLIONS_BREEDING,
        parameters: {
          ageInMonths: 60,
          productionCategory: "breeder",
          sex: "male",
          isBreeding: true,
        },
        feedIds: [ROUGHAGE_FEED],
      }),
    );
    const ok = isOk(result);
    // Pipeline is valid (Stage B passed — status is canonical), but feed is disabled
    expect(ok.eligibleFeeds).toEqual([]);
    expect(ok.disabledFeeds).toEqual([ROUGHAGE_FEED]);
    const feedResult = ok.feedResults[0];
    expect(feedResult.result.valid).toBe(false);
    expect(getIssueCodes(feedResult.result)).toContain(
      FeedValidationErrorCode.CONFIG_MISSING,
    );
    expect(getIssuePaths(feedResult.result)).toContain("statusId");
  });
});

//==========================================================================================//
//  DISPLAY LABELS REJECTED                                                                 //
//==========================================================================================//

describe("Pipeline — Display Labels Rejected", () => {
  it("display label as statusId → DISPLAY_NAME_NOT_ACCEPTED", () => {
    const result = validateBusinessInput(
      baseInput({ statusId: "Adult (Average Maintenance)" }),
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_DISPLAY_NAME_NOT_ACCEPTED,
    );
  });

  it("display label as feedId → FEED_DISPLAY_NAME_NOT_ACCEPTED", () => {
    const result = validateBusinessInput(
      baseInput({ feedIds: ["Alfalfa Hay, Early Bloom"] }),
    );
    const ok = isOk(result);
    expect(ok.disabledFeeds).toEqual(["Alfalfa Hay, Early Bloom"]);
  });
});

//==========================================================================================//
//  DETERMINISM & NON-MUTATION                                                              //
//==========================================================================================//

describe("Pipeline — Determinism & Non-Mutation", () => {
  it("repeated calls return identical results", () => {
    const input = baseInput();
    const r1 = validateBusinessInput(input);
    const r2 = validateBusinessInput(input);
    expect(r1).toEqual(r2);
  });

  it("input object is not mutated", () => {
    const input = baseInput();
    const before = {
      ...input,
      parameters: { ...input.parameters },
      feedIds: [...input.feedIds],
    };
    validateBusinessInput(input);
    expect(input).toEqual(before);
  });

  it("feedIds array is not mutated", () => {
    const feedIds = [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED];
    const before = [...feedIds];
    validateBusinessInput(baseInput({ feedIds }));
    expect(feedIds).toEqual(before);
  });

  it("parameters object is not mutated (age normalization produces a copy)", () => {
    const params = { age: 60 as any }; // legacy 'age' key, normalized to ageInMonths
    const input = baseInput({ parameters: params });
    const before = { ...params };
    validateBusinessInput(input);
    expect(params).toEqual(before);
  });
});

//==========================================================================================//
//  RESULT SHAPE                                                                            //
//==========================================================================================//

describe("Pipeline — Result Shape", () => {
  it("success result includes all expected fields", () => {
    const result = validateBusinessInput(baseInput());
    const ok = isOk(result);
    expect(ok.species).toBe("horse");
    expect(ok.statusId).toBe(ADULT_HIGH);
    expect(ok.parameters).toEqual({
      ageInMonths: 60,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    });
    expect(Array.isArray(ok.eligibleFeeds)).toBe(true);
    expect(Array.isArray(ok.disabledFeeds)).toBe(true);
    expect(Array.isArray(ok.feedResults)).toBe(true);
    expect(ok.feedResults).toHaveLength(3);
    for (const fr of ok.feedResults) {
      expect(typeof fr.feedId).toBe("string");
      expect(typeof fr.result.valid).toBe("boolean");
    }
  });

  it("failure result has valid=false and issues", () => {
    const result = validateBusinessInput(baseInput({ species: "" }));
    isFail(result);
    expect(result.issues.length).toBeGreaterThan(0);
  });
});

//==========================================================================================//
//  GUARDED — validateAndCalculateDailyFeedIntake                                           //
//==========================================================================================//

describe("Guarded — validateAndCalculateDailyFeedIntake", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("invalid pipeline → valid: false, dailyFeedIntake NOT called", () => {
    const result = validateAndCalculateDailyFeedIntake(
      baseInput({ species: "" }),
      500,
    );
    isFail(result);
    expect(dailyFeedIntake).not.toHaveBeenCalled();
  });

  it("missing ageInMonths → dailyFeedIntake NOT called", () => {
    const result = validateAndCalculateDailyFeedIntake(
      baseInput({ parameters: {} }),
      500,
    );
    isFail(result);
    expect(dailyFeedIntake).not.toHaveBeenCalled();
  });

  it("valid pipeline → dailyFeedIntake called exactly once with species, status, weightKg", () => {
    const mockResult = {
      species: "horse",
      statusId: ADULT_HIGH,
      weightKg: 500,
      consumptionRange: { min: 15, max: 25 },
      dailyFeedIntake: { minKg: 75, maxKg: 125 },
    } as any;
    vi.mocked(dailyFeedIntake).mockReturnValue(mockResult);

    const result = validateAndCalculateDailyFeedIntake(baseInput(), 500);
    const ok = isOk(result);
    expect(dailyFeedIntake).toHaveBeenCalledTimes(1);
    expect(dailyFeedIntake).toHaveBeenCalledWith(
      { species: "horse", status: ADULT_HIGH, weightKg: 500 },
      undefined,
    );
    expect(ok).toBe(mockResult);
  });

  it("valid pipeline passes traceContext through to dailyFeedIntake", () => {
    const traceContext = { enabled: true } as any;
    vi.mocked(dailyFeedIntake).mockReturnValue({} as any);

    validateAndCalculateDailyFeedIntake(baseInput(), 500, traceContext);
    expect(dailyFeedIntake).toHaveBeenCalledWith(
      { species: "horse", status: ADULT_HIGH, weightKg: 500 },
      traceContext,
    );
  });
});

//==========================================================================================//
//  GUARDED — validateAndFormulate                                                          //
//==========================================================================================//

describe("Guarded — validateAndFormulate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("invalid pipeline → valid: false, formulate NOT called", async () => {
    const result = await validateAndFormulate(
      baseInput({ statusId: "nonexistent_status" }),
      {
        species: "horse",
        feedDatabase: {},
        roughages: [],
        concentrates: [],
        animal: {} as any,
      },
      { mode: "soft" },
    );
    isFail(result);
    expect(formulate).not.toHaveBeenCalled();
  });

  it("missing ageInMonths → formulate NOT called", async () => {
    const result = await validateAndFormulate(
      baseInput({ parameters: {} }),
      {
        species: "horse",
        feedDatabase: {},
        roughages: [],
        concentrates: [],
        animal: {} as any,
      },
      { mode: "soft" },
    );
    isFail(result);
    expect(formulate).not.toHaveBeenCalled();
  });

  it("valid pipeline → formulate called exactly once with pipeline species", async () => {
    const mockResult = {
      rows: [],
      feedAmounts: {},
      minerals: {},
      totals: { cp_kg: 0, de_mcal: 0, ca_g: 0, p_g: 0, dm_kg: 0 },
      status: "Optimal",
      meta: {
        forageFraction: 0,
        concentrateFraction: 0,
        mineralFraction: 0,
        warnings: [],
      },
    } as any;
    vi.mocked(formulate).mockResolvedValue(mockResult);

    const formulationInput = {
      species: "horse",
      feedDatabase: {},
      roughages: [{ name: ROUGHAGE_FEED }],
      concentrates: [{ name: ENERGY_FEED }],
      animal: {
        totalIntakeKg: 10,
        reqCP_kg: 1,
        reqDE_mcal: 20,
        reqCa_g: 20,
        reqP_g: 10,
      },
    } as any;

    const result = await validateAndFormulate(baseInput(), formulationInput, {
      mode: "soft",
    });
    const ok = isOk(result);
    expect(formulate).toHaveBeenCalledTimes(1);
    expect(formulate).toHaveBeenCalledWith(
      { ...formulationInput, species: "horse" },
      { mode: "soft" },
    );
    expect(ok).toBe(mockResult);
  });
});

//==========================================================================================//
//  CROSS-STAGE INTEGRATION                                                                 //
//==========================================================================================//

describe("Pipeline — Cross-Stage Integration", () => {
  it("valid animal status + eligible feeds → full success", () => {
    const result = validateBusinessInput(
      baseInput({
        statusId: WORKING_HEAVY,
        parameters: {
          ageInMonths: 60,
          productionCategory: "worker",
          workIntensity: "heavy",
        },
        feedIds: [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED],
      }),
    );
    const ok = isOk(result);
    expect(ok.species).toBe("horse");
    expect(ok.statusId).toBe(WORKING_HEAVY);
    expect(ok.eligibleFeeds).toEqual([
      ROUGHAGE_FEED,
      ENERGY_FEED,
      PROTEIN_FEED,
    ]);
    expect(ok.disabledFeeds).toEqual([]);
  });

  it("valid animal status + all feeds disabled → success with empty eligibleFeeds", () => {
    const result = validateBusinessInput(
      baseInput({
        statusId: ADULT_MINIMUM,
        feedIds: [ENERGY_FEED, PROTEIN_FEED, MINERAL_FEED],
      }),
    );
    const ok = isOk(result);
    expect(ok.eligibleFeeds).toEqual([]);
    expect(ok.disabledFeeds).toEqual([ENERGY_FEED, PROTEIN_FEED, MINERAL_FEED]);
  });

  it("single-feed and candidate-list decisions agree within pipeline", () => {
    const feedIds = [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED, MINERAL_FEED];
    const pipelineResult = validateBusinessInput(baseInput({ feedIds }));
    const ok = isOk(pipelineResult);

    for (const { feedId, result } of ok.feedResults) {
      const singleResult = validateFeedEligibility("horse", ADULT_HIGH, feedId);
      expect(singleResult.valid).toBe(result.valid);
      expect(singleResult.issues.map((i) => i.code)).toEqual(
        result.issues.map((i) => i.code),
      );
    }
  });

  it("evaluateCandidateFeeds called within pipeline preserves input order", () => {
    const feedIds = [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED, MINERAL_FEED];
    const result = validateBusinessInput(baseInput({ feedIds }));
    const ok = isOk(result);
    expect(ok.feedResults.map((r) => r.feedId)).toEqual(feedIds);
  });
});
