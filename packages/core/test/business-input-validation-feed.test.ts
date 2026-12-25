//==========================================================================================//
//  Business Input Validation — Feed Eligibility Tests (Horse)                              //
//  Uses canonical Horse data from @vetwo/feed-data-horse.                                  //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { feeds } from "@vetwo/feed-data-horse";
import dietProportion from "@vetwo/feed-data-horse/dietProportion.json";
import {
  validateFeedEligibility,
  evaluateCandidateFeeds,
  FeedValidationErrorCode,
  type FeedEligibilityResult,
  type ValidatedFeedEligibility,
} from "../calc/validation/business-input/feed";
import { HORSE_STATUS_IDS } from "../calc/animal-status";

//==========================================================================================//
//  Test helpers                                                                            //
//==========================================================================================//

function isOk<T>(
  result: FeedEligibilityResult,
): Extract<FeedEligibilityResult, { valid: true }> {
  expect(result.valid).toBe(true);
  if (!result.valid) throw new Error("Expected ok result");
  return result as Extract<FeedEligibilityResult, { valid: true }>;
}

function isFail(result: FeedEligibilityResult): void {
  expect(result.valid).toBe(false);
  if (result.valid) throw new Error("Expected fail result");
}

function getIssueCodes(result: FeedEligibilityResult): string[] {
  if (result.valid) return [];
  return result.issues.map((i) => i.code);
}

function getIssuePaths(result: FeedEligibilityResult): string[] {
  if (result.valid) return [];
  return result.issues.map((i) => i.path.join("."));
}

// Canonical test feeds (from data/horse/feeds.json)
const ROUGHAGE_FEED = "alfalfa_hay_early_bloom"; // type: "roughage"
const ENERGY_FEED = "barley_grain"; // type: "energy"
const PROTEIN_FEED = "cotton_seeds"; // type: "protein"
const MINERAL_FEED = "limestone"; // type: "mineral_calcium"
const ARRAY_TYPE_FEED = "dicalcium_phosphate"; // type: array

// Canonical statuses with known proportions
const ADULT_MINIMUM = "adult_minimum"; // conc=0, hay=100
const ADULT_AVERAGE = "adult_average"; // conc=0, hay=100
const ADULT_HIGH = "adult_high"; // conc=10, hay=90
const PREGNANT_1M = "pregnant_1m"; // conc=0, hay=100
const PREGNANT_4M = "pregnant_4m"; // conc=5, hay=95
const WORKING_HEAVY = "working_heavy"; // conc=65, hay=35
const LACTATING_1M = "lactating_1m"; // conc=50, hay=50

// Statuses with CONFIG_MISSING due to stallion/stallions mismatch
const STALLIONS_BREEDING = "stallions_breeding";
const STALLIONS_NONBREEDING = "stallions_nonbreeding";

//==========================================================================================//
//  DIET PROPORTION RESOLUTION                                                              //
//==========================================================================================//

describe("Feed Eligibility — Diet Proportion Resolution", () => {
  it("every dietProportion status key resolves to {conc, hay} summing to 100", () => {
    for (const [statusId, prop] of Object.entries(
      dietProportion as Record<string, { conc: number; hay: number }>,
    )) {
      expect(prop.conc).toBeDefined();
      expect(prop.hay).toBeDefined();
      expect(typeof prop.conc).toBe("number");
      expect(typeof prop.hay).toBe("number");
      expect(prop.conc + prop.hay).toBe(100);
      expect(prop.conc).toBeGreaterThanOrEqual(0);
      expect(prop.hay).toBeGreaterThanOrEqual(0);
    }
  });

  it("adult_minimum has conc=0, hay=100", () => {
    const prop = dietProportion[ADULT_MINIMUM as keyof typeof dietProportion];
    expect(prop.conc).toBe(0);
    expect(prop.hay).toBe(100);
  });

  it("adult_high has conc=10, hay=90", () => {
    const prop = dietProportion[ADULT_HIGH as keyof typeof dietProportion];
    expect(prop.conc).toBe(10);
    expect(prop.hay).toBe(90);
  });

  it("pregnant_1m through pregnant_3m have conc=0, hay=100", () => {
    for (const m of ["1m", "2m", "3m"]) {
      const prop =
        dietProportion[`pregnant_${m}` as keyof typeof dietProportion];
      expect(prop.conc).toBe(0);
      expect(prop.hay).toBe(100);
    }
  });
});

//==========================================================================================//
//  ZERO CONC REJECTS ENERGY + PROTEIN                                                      //
//==========================================================================================//

describe("Feed Eligibility — Zero Conc Rejects Energy and Protein", () => {
  it("adult_minimum (conc=0) rejects energy feed", () => {
    const result = validateFeedEligibility("horse", ADULT_MINIMUM, ENERGY_FEED);
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.GROUP_NOT_ALLOWED,
    );
  });

  it("adult_minimum (conc=0) rejects protein feed", () => {
    const result = validateFeedEligibility(
      "horse",
      ADULT_MINIMUM,
      PROTEIN_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.GROUP_NOT_ALLOWED,
    );
  });

  it("adult_average (conc=0) rejects energy feed", () => {
    const result = validateFeedEligibility("horse", ADULT_AVERAGE, ENERGY_FEED);
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.GROUP_NOT_ALLOWED,
    );
  });

  it("pregnant_1m (conc=0) rejects energy feed", () => {
    const result = validateFeedEligibility("horse", PREGNANT_1M, ENERGY_FEED);
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.GROUP_NOT_ALLOWED,
    );
  });

  it("pregnant_1m (conc=0) rejects protein feed", () => {
    const result = validateFeedEligibility("horse", PREGNANT_1M, PROTEIN_FEED);
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.GROUP_NOT_ALLOWED,
    );
  });

  it("adult_minimum (hay=100) allows roughage feed", () => {
    const result = validateFeedEligibility(
      "horse",
      ADULT_MINIMUM,
      ROUGHAGE_FEED,
    );
    const ok = isOk(result);
    expect(ok.value.enabled).toBe(true);
    expect(ok.value.feedGroup).toBe("hay");
  });
});

//==========================================================================================//
//  POSITIVE PROPORTIONS ALLOW GROUP                                                        //
//==========================================================================================//

describe("Feed Eligibility — Positive Proportions Allow Group", () => {
  it("adult_high (conc=10, hay=90) allows roughage", () => {
    const result = validateFeedEligibility("horse", ADULT_HIGH, ROUGHAGE_FEED);
    const ok = isOk(result);
    expect(ok.value.enabled).toBe(true);
    expect(ok.value.feedGroup).toBe("hay");
  });

  it("adult_high (conc=10, hay=90) allows energy", () => {
    const result = validateFeedEligibility("horse", ADULT_HIGH, ENERGY_FEED);
    const ok = isOk(result);
    expect(ok.value.enabled).toBe(true);
    expect(ok.value.feedGroup).toBe("conc");
  });

  it("adult_high (conc=10, hay=90) allows protein", () => {
    const result = validateFeedEligibility("horse", ADULT_HIGH, PROTEIN_FEED);
    const ok = isOk(result);
    expect(ok.value.enabled).toBe(true);
    expect(ok.value.feedGroup).toBe("conc");
  });

  it("working_heavy (conc=65, hay=35) allows all three groups", () => {
    for (const [feedId, expectedGroup] of [
      [ROUGHAGE_FEED, "hay"],
      [ENERGY_FEED, "conc"],
      [PROTEIN_FEED, "conc"],
    ] as const) {
      const result = validateFeedEligibility("horse", WORKING_HEAVY, feedId);
      const ok = isOk(result);
      expect(ok.value.enabled).toBe(true);
      expect(ok.value.feedGroup).toBe(expectedGroup);
    }
  });

  it("lactating_1m (conc=50, hay=50) allows all three groups", () => {
    for (const feedId of [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED]) {
      const result = validateFeedEligibility("horse", LACTATING_1M, feedId);
      const ok = isOk(result);
      expect(ok.value.enabled).toBe(true);
    }
  });
});

//==========================================================================================//
//  UNSUPPORTED CLASSIFICATIONS                                                             //
//==========================================================================================//

describe("Feed Eligibility — Unsupported Classifications", () => {
  it("mineral_calcium feed (limestone) is rejected", () => {
    const result = validateFeedEligibility("horse", ADULT_HIGH, MINERAL_FEED);
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.UNSUPPORTED_CLASSIFICATION,
    );
  });

  it("array-type feed (dicalcium_phosphate) is rejected", () => {
    const result = validateFeedEligibility(
      "horse",
      ADULT_HIGH,
      ARRAY_TYPE_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.UNSUPPORTED_CLASSIFICATION,
    );
  });

  it("reports feedId and type in issue path for unsupported classification", () => {
    const result = validateFeedEligibility("horse", ADULT_HIGH, MINERAL_FEED);
    isFail(result);
    expect(getIssuePaths(result)).toContain("feedId.type");
  });
});

//==========================================================================================//
//  UNKNOWN / INVALID IDs                                                                   //
//==========================================================================================//

describe("Feed Eligibility — Unknown and Invalid IDs", () => {
  it("unknown species returns SPECIES_UNKNOWN", () => {
    const result = validateFeedEligibility(
      "cattle",
      ADULT_MINIMUM,
      ROUGHAGE_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain("SPECIES_UNKNOWN");
  });

  it("rabbit returns SPECIES_KNOWN_BUT_UNIMPLEMENTED", () => {
    const result = validateFeedEligibility(
      "rabbit",
      ADULT_MINIMUM,
      ROUGHAGE_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain("SPECIES_KNOWN_BUT_UNIMPLEMENTED");
  });

  it("beef returns SPECIES_NO_SELECTABLE_STATUSES", () => {
    const result = validateFeedEligibility(
      "beef",
      ADULT_MINIMUM,
      ROUGHAGE_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain("SPECIES_NO_SELECTABLE_STATUSES");
  });

  it("unknown status ID returns UNKNOWN_STATUS_ID", () => {
    const result = validateFeedEligibility(
      "horse",
      "nonexistent_status",
      ROUGHAGE_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.UNKNOWN_STATUS_ID,
    );
  });

  it("display label as status ID returns DISPLAY_NAME_NOT_ACCEPTED", () => {
    const result = validateFeedEligibility(
      "horse",
      "Adult (Average Maintenance)",
      ROUGHAGE_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.DISPLAY_NAME_NOT_ACCEPTED,
    );
  });

  it("unknown feed ID returns UNKNOWN_FEED_ID", () => {
    const result = validateFeedEligibility(
      "horse",
      ADULT_MINIMUM,
      "nonexistent_feed",
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.UNKNOWN_FEED_ID,
    );
  });

  it("display label as feed ID returns DISPLAY_NAME_NOT_ACCEPTED", () => {
    const result = validateFeedEligibility(
      "horse",
      ADULT_MINIMUM,
      "Alfalfa Hay, Early Bloom",
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.DISPLAY_NAME_NOT_ACCEPTED,
    );
  });
});

//==========================================================================================//
//  STALLION / STALLIONS MISMATCH (CONFIG_MISSING)                                          //
//==========================================================================================//

describe("Feed Eligibility — Canonical Configuration Gaps", () => {
  it("stallions_breeding (valid status ID) has no dietProportion entry -> CONFIG_MISSING", () => {
    // HORSE_STATUS_IDS uses "stallions_breeding" (plural)
    // dietProportion uses "stallion_breeding" (singular) — no match
    const result = validateFeedEligibility(
      "horse",
      STALLIONS_BREEDING,
      ROUGHAGE_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.CONFIG_MISSING,
    );
  });

  it("stallions_nonbreeding (valid status ID) has no dietProportion entry -> CONFIG_MISSING", () => {
    const result = validateFeedEligibility(
      "horse",
      STALLIONS_NONBREEDING,
      ROUGHAGE_FEED,
    );
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      FeedValidationErrorCode.CONFIG_MISSING,
    );
  });

  it("CONFIG_MISSING path is statusId", () => {
    const result = validateFeedEligibility(
      "horse",
      STALLIONS_BREEDING,
      ROUGHAGE_FEED,
    );
    isFail(result);
    expect(getIssuePaths(result)).toContain("statusId");
  });
});

//==========================================================================================//
//  RESULT SHAPE                                                                            //
//==========================================================================================//

describe("Feed Eligibility — Result Shape", () => {
  it("success result includes feedId, feedType, feedGroup, enabled, proportion", () => {
    const result = validateFeedEligibility("horse", ADULT_HIGH, ROUGHAGE_FEED);
    const ok = isOk(result);
    expect(ok.value.species).toBe("horse");
    expect(ok.value.statusId).toBe(ADULT_HIGH);
    expect(ok.value.feedId).toBe(ROUGHAGE_FEED);
    expect(ok.value.feedType).toBe("roughage");
    expect(ok.value.feedGroup).toBe("hay");
    expect(ok.value.enabled).toBe(true);
    expect(ok.value.proportion).toEqual({ conc: 10, hay: 90 });
  });

  it("failure result has valid=false and enabled not present", () => {
    const result = validateFeedEligibility("horse", ADULT_MINIMUM, ENERGY_FEED);
    isFail(result);
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
  });
});

//==========================================================================================//
//  CANDIDATE LIST EVALUATION                                                               //
//==========================================================================================//

describe("Feed Eligibility — Candidate List Evaluation", () => {
  it("evaluateCandidateFeeds preserves input order", () => {
    const feedIds = [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED, MINERAL_FEED];
    const result = evaluateCandidateFeeds("horse", ADULT_HIGH, feedIds);
    expect(result.results.map((r) => r.feedId)).toEqual(feedIds);
  });

  it("evaluateCandidateFeeds separates enabled and disabled", () => {
    const feedIds = [ROUGHAGE_FEED, ENERGY_FEED, MINERAL_FEED];
    const result = evaluateCandidateFeeds("horse", ADULT_HIGH, feedIds);
    expect(result.enabled).toContain(ROUGHAGE_FEED);
    expect(result.enabled).toContain(ENERGY_FEED);
    expect(result.disabled).toContain(MINERAL_FEED);
  });

  it("evaluateCandidateFeeds does not filter out disabled candidates", () => {
    const feedIds = [ROUGHAGE_FEED, MINERAL_FEED, ENERGY_FEED];
    const result = evaluateCandidateFeeds("horse", ADULT_MINIMUM, feedIds);
    // adult_minimum: conc=0, hay=100
    // roughage -> enabled, energy -> disabled (conc=0), mineral -> disabled
    expect(result.enabled).toEqual([ROUGHAGE_FEED]);
    expect(result.disabled).toEqual([MINERAL_FEED, ENERGY_FEED]);
  });

  it("single-feed and candidate-list decisions agree", () => {
    const feedIds = [ROUGHAGE_FEED, ENERGY_FEED, PROTEIN_FEED, MINERAL_FEED];
    const listResult = evaluateCandidateFeeds("horse", ADULT_HIGH, feedIds);
    for (const { feedId, result } of listResult.results) {
      const singleResult = validateFeedEligibility("horse", ADULT_HIGH, feedId);
      expect(singleResult.valid).toBe(result.valid);
      expect(singleResult.issues.map((i) => i.code)).toEqual(
        result.issues.map((i) => i.code),
      );
    }
  });
});

//==========================================================================================//
//  DETERMINISM AND NON-MUTATION                                                            //
//==========================================================================================//

describe("Feed Eligibility — Determinism and Non-Mutation", () => {
  it("repeated calls return identical results", () => {
    const r1 = validateFeedEligibility("horse", ADULT_HIGH, ROUGHAGE_FEED);
    const r2 = validateFeedEligibility("horse", ADULT_HIGH, ROUGHAGE_FEED);
    expect(r1).toEqual(r2);
  });

  it("input feedIds array is not mutated by evaluateCandidateFeeds", () => {
    const feedIds = [ROUGHAGE_FEED, ENERGY_FEED, MINERAL_FEED];
    const before = [...feedIds];
    evaluateCandidateFeeds("horse", ADULT_HIGH, feedIds);
    expect(feedIds).toEqual(before);
  });
});

//==========================================================================================//
//  ALL HORSE STATUS COVERAGE                                                               //
//==========================================================================================//

describe("Feed Eligibility — All Horse Status Coverage", () => {
  it("every status in HORSE_STATUS_IDS produces a structured result (never throws)", () => {
    for (const statusId of HORSE_STATUS_IDS) {
      expect(() => {
        validateFeedEligibility("horse", statusId, ROUGHAGE_FEED);
      }).not.toThrow();
    }
  });

  it("every status in dietProportion produces a structured result (never throws)", () => {
    for (const statusId of Object.keys(
      dietProportion as Record<string, unknown>,
    )) {
      expect(() => {
        validateFeedEligibility("horse", statusId, ROUGHAGE_FEED);
      }).not.toThrow();
    }
  });

  it("statuses with conc=0 reject energy and protein across all matching statuses", () => {
    const zeroConcStatuses = [
      ADULT_MINIMUM,
      ADULT_AVERAGE,
      PREGNANT_1M,
      "pregnant_2m",
      "pregnant_3m",
    ];
    for (const statusId of zeroConcStatuses) {
      const energyResult = validateFeedEligibility(
        "horse",
        statusId,
        ENERGY_FEED,
      );
      const proteinResult = validateFeedEligibility(
        "horse",
        statusId,
        PROTEIN_FEED,
      );
      expect(energyResult.valid).toBe(false);
      expect(proteinResult.valid).toBe(false);
      expect(getIssueCodes(energyResult)).toContain(
        FeedValidationErrorCode.GROUP_NOT_ALLOWED,
      );
      expect(getIssueCodes(proteinResult)).toContain(
        FeedValidationErrorCode.GROUP_NOT_ALLOWED,
      );
    }
  });

  it("every feed in catalog has a type field (string or array)", () => {
    for (const [feedId, feed] of Object.entries(
      feeds as Record<string, { readonly type?: string | readonly string[] }>,
    )) {
      expect(feed.type).toBeDefined();
      expect(typeof feed.type === "string" || Array.isArray(feed.type)).toBe(
        true,
      );
    }
  });
});

//==========================================================================================//
//  FEED VALIDATION ERROR CODES                                                             //
//==========================================================================================//

describe("Feed Eligibility — Error Codes", () => {
  it("GROUP_NOT_ALLOWED includes feedGroup in message context", () => {
    const result = validateFeedEligibility("horse", ADULT_MINIMUM, ENERGY_FEED);
    isFail(result);
    const message = result.issues[0].message;
    expect(message).toContain("Concentrates");
    expect(message).toContain("0");
  });

  it("UNSUPPORTED_CLASSIFICATION lists supported classifications", () => {
    const result = validateFeedEligibility("horse", ADULT_HIGH, MINERAL_FEED);
    isFail(result);
    const message = result.issues[0].message;
    expect(message).toContain("roughage");
    expect(message).toContain("energy");
    expect(message).toContain("protein");
  });
});
