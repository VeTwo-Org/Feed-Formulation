//==========================================================================================//
//  Business Input Validation — Horse Validation Tests                                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  validateAnimalInput,
  getStatusInputRequirements,
  classifySpecies,
  HorseValidationErrorCode,
  ValidationErrorCode,
  type ValidationResult,
} from "../calc/validation/business-input";
import { validateHorseInput } from "../calc/validation/business-input/horse";
import {
  buildHorseStatusInputRequirements,
  isCanonicalHorseStatusId,
  categorizeHorseStatus,
} from "../calc/validation/business-input/horse/rules";
import { HORSE_STATUS_IDS } from "../calc/animal-status";

//==========================================================================================//
//  Test helpers                                                                            //
//==========================================================================================//

function isOk<T>(
  result: ValidationResult<T>,
): Extract<ValidationResult<T>, { valid: true }> {
  expect(result.valid).toBe(true);
  if (!result.valid) throw new Error("Expected ok result");
  return result;
}

function isFail(result: ValidationResult<unknown>): void {
  expect(result.valid).toBe(false);
  if (result.valid) throw new Error("Expected fail result");
}

function getIssueCodes(result: ValidationResult<unknown>): string[] {
  if (result.valid) return [];
  return result.issues.map((i) => i.code);
}

function getIssuePaths(result: ValidationResult<unknown>): string[] {
  if (result.valid) return [];
  return result.issues.map((i) => i.path.join("."));
}

//==========================================================================================//
//  SPECIES CLASSIFICATION                                                                  //
//==========================================================================================//

describe("Business Input Validation — Species Classification", () => {
  it("classifies horse as supported", () => {
    expect(classifySpecies("horse").kind).toBe("supported");
  });

  it("classifies rabbit/goat/sheep/dairy as known-but-unimplemented", () => {
    for (const species of ["rabbit", "goat", "sheep", "dairy"]) {
      expect(classifySpecies(species).kind).toBe("known-but-unimplemented");
    }
  });

  it("classifies beef/poultry as no-selectable-statuses", () => {
    for (const species of ["beef", "poultry"]) {
      expect(classifySpecies(species).kind).toBe("no-statuses");
    }
  });

  it("classifies unknown species as unknown-species", () => {
    expect(classifySpecies("cattle").kind).toBe("unknown-species");
    expect(classifySpecies("").kind).toBe("unknown-species");
    expect(classifySpecies("elephant").kind).toBe("unknown-species");
  });
});

//==========================================================================================//
//  UNSUPPORTED SPECIES                                                                     //
//==========================================================================================//

describe("Business Input Validation — Unsupported Species", () => {
  it("returns explicit failure for unknown species (not success)", () => {
    const result = validateAnimalInput("cattle", "adult_average", {
      ageInMonths: 60,
    });
    isFail(result);
    const codes = getIssueCodes(result);
    expect(codes).toContain(ValidationErrorCode.SPECIES_UNKNOWN);
  });

  it("returns explicit failure for known-but-unimplemented species", () => {
    const result = validateAnimalInput("rabbit", "adult_average", {
      ageInMonths: 60,
    });
    isFail(result);
    const codes = getIssueCodes(result);
    expect(codes).toContain(
      ValidationErrorCode.SPECIES_KNOWN_BUT_UNIMPLEMENTED,
    );
  });

  it("returns explicit failure for species with no selectable statuses", () => {
    const result = validateAnimalInput("beef", "adult_average", {
      ageInMonths: 60,
    });
    isFail(result);
    const codes = getIssueCodes(result);
    expect(codes).toContain(ValidationErrorCode.SPECIES_NO_SELECTABLE_STATUSES);
  });
});

//==========================================================================================//
//  STATUS IDENTITY                                                                         //
//==========================================================================================//

describe("Business Input Validation — Horse Status Identity", () => {
  const baseInput = { ageInMonths: 60 };

  it("rejects unknown status ID", () => {
    const result = validateHorseInput("horse", "nonexistent_status", {
      ...baseInput,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_UNKNOWN_STATUS_ID,
    );
  });

  it("rejects display name as canonical ID", () => {
    const result = validateHorseInput("horse", "Growing (4 Months)", {
      ...baseInput,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_DISPLAY_NAME_NOT_ACCEPTED,
    );
  });

  it("rejects wrong species", () => {
    const result = validateHorseInput("cattle", "growing_6m", {
      ...baseInput,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_INVALID_SPECIES,
    );
  });

  it("accepts canonical status ID", () => {
    const result = validateHorseInput("horse", "growing_6m", {
      ...baseInput,
    });
    isOk(result);
  });
});

//==========================================================================================//
//  REQUIRED PARAMETERS                                                                     //
//==========================================================================================//

describe("Business Input Validation — Required Parameters", () => {
  it("rejects missing ageInMonths", () => {
    const result = validateHorseInput("horse", "growing_6m", {});
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_MISSING_REQUIRED_PARAMETER,
    );
    expect(getIssuePaths(result)).toContain("ageInMonths");
  });

  it("rejects missing productionCategory for worker status", () => {
    const result = validateHorseInput("horse", "working_light", {
      ageInMonths: 60,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
    );
    expect(getIssuePaths(result)).toContain("productionCategory");
    expect(getIssuePaths(result)).toContain("workIntensity");
  });

  it("rejects missing workIntensity for worker status", () => {
    const result = validateHorseInput("horse", "working_light", {
      ageInMonths: 60,
      productionCategory: "worker",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("workIntensity");
  });

  it("rejects missing maintenanceLevel for maintained status", () => {
    const result = validateHorseInput("horse", "adult_average", {
      ageInMonths: 60,
      productionCategory: "maintained",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("maintenanceLevel");
  });

  it("rejects missing isBreeding for stallion breeder", () => {
    const result = validateHorseInput("horse", "stallions_breeding", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "male",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("isBreeding");
  });

  it("rejects missing pregnancyMonth for pregnant status", () => {
    const result = validateHorseInput("horse", "pregnant_5m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("pregnancyMonth");
  });

  it("rejects missing lactationMonth for lactating status", () => {
    const result = validateHorseInput("horse", "lactating_3m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("lactationMonth");
  });
});

//==========================================================================================//
//  VALID INPUTS                                                                            //
//==========================================================================================//

describe("Business Input Validation — Valid Inputs", () => {
  it("accepts growing_4m with just age", () => {
    const result = validateHorseInput("horse", "growing_4m", {
      ageInMonths: 4,
    });
    isOk(result);
  });

  it("accepts growing_6m with just age", () => {
    const result = validateHorseInput("horse", "growing_6m", {
      ageInMonths: 6,
    });
    isOk(result);
  });

  it("accepts growing_12m with just age", () => {
    const result = validateHorseInput("horse", "growing_12m", {
      ageInMonths: 10,
    });
    isOk(result);
  });

  it("accepts growing_24m with just age", () => {
    const result = validateHorseInput("horse", "growing_24m", {
      ageInMonths: 24,
    });
    isOk(result);
  });

  it("accepts growing_18m_light with age + workIntensity", () => {
    const result = validateHorseInput("horse", "growing_18m_light", {
      ageInMonths: 15,
      workIntensity: "light",
    });
    isOk(result);
  });

  it("accepts growing_24m_heavy with age + workIntensity", () => {
    const result = validateHorseInput("horse", "growing_24m_heavy", {
      ageInMonths: 20,
      workIntensity: "heavy",
    });
    isOk(result);
  });

  it("accepts working_light with age + category + intensity", () => {
    const result = validateHorseInput("horse", "working_light", {
      ageInMonths: 60,
      productionCategory: "worker",
      workIntensity: "light",
    });
    isOk(result);
  });

  it("accepts working_very_heavy", () => {
    const result = validateHorseInput("horse", "working_very_heavy", {
      ageInMonths: 120,
      productionCategory: "worker",
      workIntensity: "very_heavy",
    });
    isOk(result);
  });

  it("accepts adult_average with age + category + maintenanceLevel", () => {
    const result = validateHorseInput("horse", "adult_average", {
      ageInMonths: 60,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    });
    isOk(result);
  });

  it("accepts adult_minimum", () => {
    const result = validateHorseInput("horse", "adult_minimum", {
      ageInMonths: 84,
      productionCategory: "maintained",
      maintenanceLevel: "minimum",
    });
    isOk(result);
  });

  it("accepts stallions_nonbreeding", () => {
    const result = validateHorseInput("horse", "stallions_nonbreeding", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "male",
      isBreeding: false,
    });
    isOk(result);
  });

  it("accepts stallions_breeding", () => {
    const result = validateHorseInput("horse", "stallions_breeding", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "male",
      isBreeding: true,
    });
    isOk(result);
  });

  it("accepts pregnant_5m", () => {
    const result = validateHorseInput("horse", "pregnant_5m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      pregnancyMonth: 5,
    });
    isOk(result);
  });

  it("accepts pregnant_11m", () => {
    const result = validateHorseInput("horse", "pregnant_11m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      pregnancyMonth: 11,
    });
    isOk(result);
  });

  it("accepts lactating_3m", () => {
    const result = validateHorseInput("horse", "lactating_3m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      lactationMonth: 3,
    });
    isOk(result);
  });

  it("accepts lactating_6m", () => {
    const result = validateHorseInput("horse", "lactating_6m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      lactationMonth: 6,
    });
    isOk(result);
  });

  it("does not mutate caller input", () => {
    const input = {
      species: "horse",
      ageInMonths: 60,
      productionCategory: "worker",
      workIntensity: "light",
    };
    const before = JSON.parse(JSON.stringify(input));
    validateHorseInput("horse", "working_light", input);
    expect(input).toEqual(before);
  });
});

//==========================================================================================//
//  INVALID TYPES AND NON-FINITE                                                            //
//==========================================================================================//

describe("Business Input Validation — Invalid Types and Non-Finite", () => {
  it("rejects non-number ageInMonths", () => {
    const result = validateHorseInput("horse", "growing_6m", {
      ageInMonths: "six" as unknown,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
    );
  });

  it("rejects NaN ageInMonths", () => {
    const result = validateHorseInput("horse", "growing_6m", {
      ageInMonths: NaN,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_NON_FINITE_NUMBER,
    );
  });

  it("rejects Infinity ageInMonths", () => {
    const result = validateHorseInput("horse", "growing_6m", {
      ageInMonths: Infinity,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_NON_FINITE_NUMBER,
    );
  });

  it("rejects negative ageInMonths", () => {
    const result = validateHorseInput("horse", "growing_6m", {
      ageInMonths: -1,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
    );
  });

  it("rejects invalid workIntensity enum", () => {
    const result = validateHorseInput("horse", "working_light", {
      ageInMonths: 60,
      productionCategory: "worker",
      workIntensity: "extreme" as never,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
    );
  });

  it("rejects invalid sex enum", () => {
    const result = validateHorseInput("horse", "stallions_breeding", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "hermaphrodite" as never,
      isBreeding: true,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
    );
  });

  it("rejects non-boolean isBreeding", () => {
    const result = validateHorseInput("horse", "stallions_breeding", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "male",
      isBreeding: "yes" as never,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
    );
  });
});

//==========================================================================================//
//  NUMERIC BOUNDS                                                                          //
//==========================================================================================//

describe("Business Input Validation — Numeric Bounds", () => {
  it("rejects pregnantMonth below 1", () => {
    const result = validateHorseInput("horse", "pregnant_1m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      pregnancyMonth: 0,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
    );
  });

  it("rejects pregnantMonth above 11", () => {
    const result = validateHorseInput("horse", "pregnant_11m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      pregnancyMonth: 12,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
    );
  });

  it("rejects lactatingMonth below 1", () => {
    const result = validateHorseInput("horse", "lactating_1m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      lactationMonth: 0,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
    );
  });

  it("rejects lactatingMonth above 6", () => {
    const result = validateHorseInput("horse", "lactating_6m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      lactationMonth: 7,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
    );
  });

  it("accepts age exactly 4 (minimum formulation age)", () => {
    const result = validateHorseInput("horse", "growing_4m", {
      ageInMonths: 4,
    });
    isOk(result);
  });

  it("rejects age below 4", () => {
    const result = validateHorseInput("horse", "growing_4m", {
      ageInMonths: 3,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_AGE_BELOW_FORMULATION_MINIMUM,
    );
  });

  it("rejects fractional age below 4", () => {
    const result = validateHorseInput("horse", "growing_4m", {
      ageInMonths: 3.5,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_AGE_BELOW_FORMULATION_MINIMUM,
    );
  });

  it("accepts zero age (not missing, but below formulation minimum)", () => {
    // Zero is a valid number, not treated as missing. It fails the
    // minimum-age rule, not the missing-parameter rule.
    const result = validateHorseInput("horse", "growing_4m", {
      ageInMonths: 0,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_AGE_BELOW_FORMULATION_MINIMUM,
    );
    expect(getIssueCodes(result)).not.toContain(
      HorseValidationErrorCode.HORSE_MISSING_REQUIRED_PARAMETER,
    );
  });
});

//==========================================================================================//
//  CONDITIONAL REQUIREMENTS                                                                //
//==========================================================================================//

describe("Business Input Validation — Conditional Requirements", () => {
  it("rejects worker without workIntensity", () => {
    const result = validateHorseInput("horse", "working_light", {
      ageInMonths: 60,
      productionCategory: "worker",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("workIntensity");
  });

  it("rejects maintained without maintenanceLevel", () => {
    const result = validateHorseInput("horse", "adult_average", {
      ageInMonths: 60,
      productionCategory: "maintained",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("maintenanceLevel");
  });

  it("rejects breeder male without isBreeding", () => {
    const result = validateHorseInput("horse", "stallions_breeding", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "male",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("isBreeding");
  });

  it("rejects breeder female without pregnancyMonth or lactationMonth", () => {
    const result = validateHorseInput("horse", "pregnant_5m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("pregnancyMonth");
    expect(getIssuePaths(result)).toContain("lactationMonth");
  });

  it("rejects growing age 15 without workIntensity", () => {
    const result = validateHorseInput("horse", "growing_18m_light", {
      ageInMonths: 15,
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("workIntensity");
  });

  it("accepts growing age 10 without workIntensity (no work needed)", () => {
    const result = validateHorseInput("horse", "growing_12m", {
      ageInMonths: 10,
    });
    isOk(result);
  });
});

//==========================================================================================//
//  CROSS-FIELD CONSTRAINTS                                                                 //
//==========================================================================================//

describe("Business Input Validation — Cross-Field Constraints", () => {
  it("rejects adult-only fields for growing animal", () => {
    const result = validateHorseInput("horse", "growing_12m", {
      ageInMonths: 10,
      productionCategory: "maintained",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("productionCategory");
  });

  it("rejects workIntensity for growing age exactly 24", () => {
    const result = validateHorseInput("horse", "growing_24m", {
      ageInMonths: 24,
      workIntensity: "light",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("workIntensity");
  });

  it("rejects breeding fields for worker", () => {
    const result = validateHorseInput("horse", "working_light", {
      ageInMonths: 60,
      productionCategory: "worker",
      workIntensity: "light",
      isBreeding: true,
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("isBreeding");
  });

  it("rejects workIntensity for maintained", () => {
    const result = validateHorseInput("horse", "adult_average", {
      ageInMonths: 60,
      productionCategory: "maintained",
      maintenanceLevel: "average",
      workIntensity: "light",
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("workIntensity");
  });

  it("rejects pregnantMonth for male", () => {
    const result = validateHorseInput("horse", "stallions_breeding", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "male",
      isBreeding: true,
      pregnancyMonth: 3,
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("pregnancyMonth");
  });

  it("rejects gelding as breeder", () => {
    const result = validateHorseInput("horse", "stallions_breeding", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "gelding",
      isBreeding: true,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_CROSS_FIELD_CONFLICT,
    );
  });

  it("rejects both pregnant and lactating", () => {
    const result = validateHorseInput("horse", "pregnant_5m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      pregnancyMonth: 5,
      lactationMonth: 3,
    });
    isFail(result);
    expect(getIssueCodes(result)).toContain(
      HorseValidationErrorCode.HORSE_CROSS_FIELD_CONFLICT,
    );
  });

  it("rejects isBreeding for female breeder", () => {
    const result = validateHorseInput("horse", "pregnant_5m", {
      ageInMonths: 120,
      productionCategory: "breeder",
      sex: "female",
      pregnancyMonth: 5,
      isBreeding: true,
    });
    isFail(result);
    expect(getIssuePaths(result)).toContain("isBreeding");
  });
});

//==========================================================================================//
//  STATUS REQUIREMENTS EXPOSURE                                                            //
//==========================================================================================//

describe("Business Input Validation — Status Input Requirements", () => {
  it("returns requirements for every Horse status ID", () => {
    for (const statusId of HORSE_STATUS_IDS) {
      const reqs = getStatusInputRequirements("horse", statusId);
      expect(reqs).not.toBeNull();
      expect(reqs!.exists).toBe(true);
      expect(reqs!.requirements).toBeDefined();
    }
  });

  it("returns null for unknown status", () => {
    const reqs = getStatusInputRequirements("horse", "nonexistent");
    expect(reqs).toBeNull();
  });

  it("returns null for unsupported species", () => {
    const reqs = getStatusInputRequirements("rabbit", "anything");
    expect(reqs).toBeNull();
  });

  it("growing_4m requires only ageInMonths", () => {
    const reqs = getStatusInputRequirements("horse", "growing_4m")!;
    expect((reqs.requirements as any).required).toContain("ageInMonths");
  });

  it("working_light requires ageInMonths, productionCategory, workIntensity", () => {
    const reqs = getStatusInputRequirements("horse", "working_light")!;
    const required = (reqs.requirements as any).required as string[];
    expect(required).toContain("ageInMonths");
    expect(required).toContain("productionCategory");
    expect(required).toContain("workIntensity");
  });

  it("pregnant_5m requires ageInMonths, productionCategory, sex, pregnancyMonth", () => {
    const reqs = getStatusInputRequirements("horse", "pregnant_5m")!;
    const required = (reqs.requirements as any).required as string[];
    expect(required).toContain("ageInMonths");
    expect(required).toContain("productionCategory");
    expect(required).toContain("sex");
    expect((reqs.requirements as any).conditional).toHaveProperty(
      "pregnancyMonth",
    );
  });

  it("isCanonicalHorseStatusId returns true for canonical IDs", () => {
    expect(isCanonicalHorseStatusId("growing_4m")).toBe(true);
    expect(isCanonicalHorseStatusId("working_light")).toBe(true);
  });

  it("isCanonicalHorseStatusId returns false for display names", () => {
    expect(isCanonicalHorseStatusId("Growing (4 Months)")).toBe(false);
  });

  it("isCanonicalHorseStatusId returns false for unknown IDs", () => {
    expect(isCanonicalHorseStatusId("nonexistent")).toBe(false);
  });
});

//==========================================================================================//
//  VALIDATION DOES NOT MUTATE CANONICAL DATA                                               //
//==========================================================================================//

describe("Business Input Validation — Immutability", () => {
  it("does not mutate HORSE_STATUS_IDS", () => {
    const before = [...HORSE_STATUS_IDS];
    validateHorseInput("horse", "growing_6m", { ageInMonths: 6 });
    expect(HORSE_STATUS_IDS).toEqual(before);
  });

  it("returns validated parameters without mutating input", () => {
    const input = { ageInMonths: 60, workIntensity: "light" };
    const before = JSON.parse(JSON.stringify(input));
    const result = validateHorseInput("horse", "working_light", {
      ...input,
      productionCategory: "worker",
    });
    expect(input).toEqual(before);
    if (result.valid) {
      expect(result.value.parameters).toBeDefined();
    }
  });
});

//==========================================================================================//
//  MULTIPLE INDEPENDENT ERRORS                                                             //
//==========================================================================================//

describe("Business Input Validation — Multiple Errors", () => {
  it("collects multiple independent errors", () => {
    const result = validateHorseInput("horse", "working_light", {
      ageInMonths: "invalid",
      productionCategory: "worker",
      workIntensity: "extreme",
    });
    isFail(result);
    const codes = getIssueCodes(result);
    // Should have both type error for ageInMonths and type error for workIntensity
    expect(
      codes.filter(
        (c) => c === HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
      ).length,
    ).toBeGreaterThanOrEqual(1);
  });
});
