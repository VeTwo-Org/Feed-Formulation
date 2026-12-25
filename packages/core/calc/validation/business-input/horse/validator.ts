//==========================================================================================//
//  Business Input Validation — Horse Validator                                             //
//  Pure, deterministic validation of Horse animal input parameters.                        //
//  Never throws for ordinary invalid input; returns ValidationResult.                      //
//==========================================================================================//

import { z } from "zod";
import { HorseValidationErrorCode, ValidationErrorCode } from "../codes";
import type {
  ValidationIssue,
  ValidationResult,
  ValidatedAnimalInput,
} from "../types";
import { fail, failWith, ok } from "../result";
import {
  buildHorseStatusInputRequirements,
  categorizeHorseStatus,
  HORSE_NUMERIC_BOUNDS,
  HORSE_PARAMETER_TYPES,
  isCanonicalHorseStatusId,
} from "./rules";
import { getStatusLabel, getStatusOptions } from "../../../animal-status";

// -----------------------------------------------------------------------------
// Schema field access for per-field type validation
// -----------------------------------------------------------------------------

import { HorseParameterSchema } from "../../../animal-status";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

// -----------------------------------------------------------------------------
// Per-field type validation using HorseParameterSchema
// -----------------------------------------------------------------------------

function validateFieldType(
  field: string,
  value: unknown,
  issues: ValidationIssue[],
): void {
  const fieldSchema = (HorseParameterSchema as z.ZodObject<any>).shape[field];
  if (!fieldSchema) {
    // Field not in schema — unknown field. Do not reject unrelated optional
    // fields unless the contract explicitly requires it.
    return;
  }

  const result = fieldSchema.safeParse(value);
  if (!result.success) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
      path: [field],
      message: `${field} must be ${(HORSE_PARAMETER_TYPES as Record<string, string>)[field] ?? "a valid value"}.`,
      severity: "error",
    });
  }
}

// -----------------------------------------------------------------------------
// Numeric bounds validation
// -----------------------------------------------------------------------------

function validateNumericBounds(
  field: string,
  value: number,
  issues: ValidationIssue[],
): void {
  const bounds = HORSE_NUMERIC_BOUNDS[field];
  if (!bounds) return;

  if (bounds.min !== undefined && value < bounds.min) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
      path: [field],
      message: `${field} must be >= ${bounds.min}, received ${value}.`,
      severity: "error",
    });
  }
  if (bounds.max !== undefined && value > bounds.max) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
      path: [field],
      message: `${field} must be <= ${bounds.max}, received ${value}.`,
      severity: "error",
    });
  }
}

// -----------------------------------------------------------------------------
// Cross-field constraint validation (from resolver validateCrossFieldConstraints)
// -----------------------------------------------------------------------------

function validateCrossFieldConstraints(
  params: Record<string, unknown>,
  ageInMonths: number | undefined,
  issues: ValidationIssue[],
): void {
  const productionCategory = params.productionCategory;

  // Age <= 24: growing. Adult-only fields forbidden.
  if (ageInMonths !== undefined && ageInMonths <= 24) {
    const checkField = (field: string, value: unknown): void => {
      if (value !== undefined) {
        issues.push({
          code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
          path: [field],
          message: `${field} is not applicable for growing animals (age <= 24 months).`,
          severity: "error",
        });
      }
    };

    checkField("productionCategory", productionCategory);
    checkField("maintenanceLevel", params.maintenanceLevel);
    checkField("isBreeding", params.isBreeding);
    checkField("pregnantMonth", params.pregnantMonth);
    checkField("lactatingMonth", params.lactatingMonth);
    checkField("breedingStatus", params.breedingStatus);
    checkField("pregnancyMonth", params.pregnancyMonth);
    checkField("lactationMonth", params.lactationMonth);

    if (ageInMonths === 24 && params.workIntensity !== undefined) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
        path: ["workIntensity"],
        message:
          "workIntensity is not applicable for growing animals aged exactly 24 months.",
        severity: "error",
      });
    }

    return;
  }

  // Age > 24: adult. Validate field conflicts by productionCategory.
  if (productionCategory === "worker") {
    const add = (field: string, message: string): void => {
      issues.push({
        code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
        path: [field],
        message,
        severity: "error",
      });
    };
    if (params.maintenanceLevel !== undefined) {
      add(
        "maintenanceLevel",
        "maintenanceLevel is not applicable when productionCategory is 'worker'.",
      );
    }
    if (params.isBreeding !== undefined) {
      add(
        "isBreeding",
        "isBreeding is not applicable when productionCategory is 'worker'.",
      );
    }
    if (params.pregnantMonth !== undefined) {
      add(
        "pregnantMonth",
        "pregnantMonth is not applicable when productionCategory is 'worker'.",
      );
    }
    if (params.lactatingMonth !== undefined) {
      add(
        "lactatingMonth",
        "lactatingMonth is not applicable when productionCategory is 'worker'.",
      );
    }
    if (params.breedingStatus !== undefined) {
      add(
        "breedingStatus",
        "breedingStatus is not applicable when productionCategory is 'worker'.",
      );
    }
    if (params.pregnancyMonth !== undefined) {
      add(
        "pregnancyMonth",
        "pregnancyMonth is not applicable when productionCategory is 'worker'.",
      );
    }
    if (params.lactationMonth !== undefined) {
      add(
        "lactationMonth",
        "lactationMonth is not applicable when productionCategory is 'worker'.",
      );
    }
  }

  if (productionCategory === "maintained") {
    const add = (field: string, message: string): void => {
      issues.push({
        code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
        path: [field],
        message,
        severity: "error",
      });
    };
    if (params.workIntensity !== undefined) {
      add(
        "workIntensity",
        "workIntensity is not applicable when productionCategory is 'maintained'.",
      );
    }
    if (params.isBreeding !== undefined) {
      add(
        "isBreeding",
        "isBreeding is not applicable when productionCategory is 'maintained'.",
      );
    }
    if (params.pregnantMonth !== undefined) {
      add(
        "pregnantMonth",
        "pregnantMonth is not applicable when productionCategory is 'maintained'.",
      );
    }
    if (params.lactatingMonth !== undefined) {
      add(
        "lactatingMonth",
        "lactatingMonth is not applicable when productionCategory is 'maintained'.",
      );
    }
    if (params.breedingStatus !== undefined) {
      add(
        "breedingStatus",
        "breedingStatus is not applicable when productionCategory is 'maintained'.",
      );
    }
    if (params.pregnancyMonth !== undefined) {
      add(
        "pregnancyMonth",
        "pregnancyMonth is not applicable when productionCategory is 'maintained'.",
      );
    }
    if (params.lactationMonth !== undefined) {
      add(
        "lactationMonth",
        "lactationMonth is not applicable when productionCategory is 'maintained'.",
      );
    }
  }

  if (productionCategory === "breeder") {
    const sex = params.sex;
    const add = (field: string, message: string): void => {
      issues.push({
        code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
        path: [field],
        message,
        severity: "error",
      });
    };

    if (sex === "male") {
      if (params.pregnantMonth !== undefined) {
        add("pregnantMonth", "pregnantMonth is not applicable to male horses.");
      }
      if (params.lactatingMonth !== undefined) {
        add(
          "lactatingMonth",
          "lactatingMonth is not applicable to male horses.",
        );
      }
      if (params.pregnancyMonth !== undefined) {
        add(
          "pregnancyMonth",
          "pregnancyMonth is not applicable to male horses.",
        );
      }
      if (params.lactationMonth !== undefined) {
        add(
          "lactationMonth",
          "lactationMonth is not applicable to male horses.",
        );
      }
      if (
        params.breedingStatus !== undefined &&
        (params.breedingStatus === "pregnant" ||
          params.breedingStatus === "lactating")
      ) {
        add(
          "breedingStatus",
          "breedingStatus pregnant or lactating is not applicable to male horses.",
        );
      }
      if (params.workIntensity !== undefined) {
        add(
          "workIntensity",
          "workIntensity is not applicable when productionCategory is 'breeder'.",
        );
      }
      if (params.maintenanceLevel !== undefined) {
        add(
          "maintenanceLevel",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'.",
        );
      }
    }

    if (sex === "female") {
      if (params.isBreeding !== undefined) {
        add("isBreeding", "isBreeding is not applicable to female horses.");
      }
      if (
        params.breedingStatus !== undefined &&
        (params.breedingStatus === "breeding" ||
          params.breedingStatus === "nonbreeding")
      ) {
        add(
          "breedingStatus",
          "breedingStatus breeding or nonbreeding is not applicable to female horses.",
        );
      }
      if (params.workIntensity !== undefined) {
        add(
          "workIntensity",
          "workIntensity is not applicable when productionCategory is 'breeder'.",
        );
      }
      if (params.maintenanceLevel !== undefined) {
        add(
          "maintenanceLevel",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'.",
        );
      }
    }

    if (sex === "gelding") {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CROSS_FIELD_CONFLICT,
        path: ["sex"],
        message: "Geldings cannot be classified as breeders.",
        severity: "error",
      });
    }

    // Cannot be both pregnant and lactating
    const pregMonth = params.pregnancyMonth ?? params.pregnantMonth;
    const lacMonth = params.lactationMonth ?? params.lactatingMonth;
    if (pregMonth !== undefined && lacMonth !== undefined) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CROSS_FIELD_CONFLICT,
        path: ["pregnancyMonth", "lactationMonth"],
        message: "Cannot be both pregnant and lactating at the same time.",
        severity: "error",
      });
    }
  }
}

// -----------------------------------------------------------------------------
// Conditional requirement validation
// -----------------------------------------------------------------------------

function validateConditionalRequirements(
  category: import("./rules").HorseStatusCategory | null,
  params: Record<string, unknown>,
  ageInMonths: number | undefined,
  issues: ValidationIssue[],
): void {
  if (category === null) return;

  // Worker: productionCategory and workIntensity required
  if (category === "worker") {
    if (params.productionCategory === undefined) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
        path: ["productionCategory"],
        message:
          "productionCategory is required when status requires worker category.",
        severity: "error",
      });
    }
    if (params.workIntensity === undefined) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
        path: ["workIntensity"],
        message:
          "workIntensity is required when productionCategory is 'worker'.",
        severity: "error",
      });
    }
  }

  // Maintained: maintenanceLevel required
  if (category === "maintained" && params.maintenanceLevel === undefined) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
      path: ["maintenanceLevel"],
      message:
        "maintenanceLevel is required when productionCategory is 'maintained'.",
      severity: "error",
    });
  }

  // Breeder male: isBreeding required
  if (category === "breeder-male" && params.isBreeding === undefined) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
      path: ["isBreeding"],
      message: "isBreeding is required for male breeding animals.",
      severity: "error",
    });
  }

  // Breeder female: pregnancyMonth XOR lactationMonth required
  if (category === "breeder-female") {
    const pregMonth = params.pregnancyMonth ?? params.pregnantMonth;
    const lacMonth = params.lactationMonth ?? params.lactatingMonth;
    if (pregMonth === undefined && lacMonth === undefined) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
        path: ["pregnancyMonth"],
        message:
          "pregnancyMonth or lactationMonth is required for female breeding animals.",
        severity: "error",
      });
      issues.push({
        code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
        path: ["lactationMonth"],
        message:
          "pregnancyMonth or lactationMonth is required for female breeding animals.",
        severity: "error",
      });
    }
  }

  // Growing ages 13-23: workIntensity required for work-intensity statuses
  if (
    category === "growing" &&
    ageInMonths !== undefined &&
    ageInMonths > 12 &&
    ageInMonths < 24 &&
    params.workIntensity === undefined
  ) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
      path: ["workIntensity"],
      message:
        "workIntensity is required for growing animals aged 13-23 months.",
      severity: "error",
    });
  }
}

// -----------------------------------------------------------------------------
// Main validator
// -----------------------------------------------------------------------------

export function validateHorseInput(
  species: string,
  statusId: string,
  input: Record<string, unknown>,
): ValidationResult<ValidatedAnimalInput> {
  const issues: ValidationIssue[] = [];

  // 1. Species check
  if (species !== "horse") {
    return failWith([
      {
        code: HorseValidationErrorCode.HORSE_INVALID_SPECIES,
        path: ["species"],
        message: `Expected species "horse", received "${species}".`,
        severity: "error",
      },
    ]);
  }

  // 2. Status ID existence and canonical-ID check
  if (!isCanonicalHorseStatusId(statusId)) {
    // Check whether the value is a display label (lookup by label value).
    const options = getStatusOptions("horse");
    const isDisplayLabel = options.some((opt) => opt.label === statusId);
    if (isDisplayLabel) {
      return failWith([
        {
          code: HorseValidationErrorCode.HORSE_DISPLAY_NAME_NOT_ACCEPTED,
          path: ["statusId"],
          message: `"${statusId}" is a display label, not a canonical status ID. Use the canonical ID (e.g. "growing_4m").`,
          severity: "error",
        },
      ]);
    }
    return failWith([
      {
        code: HorseValidationErrorCode.HORSE_UNKNOWN_STATUS_ID,
        path: ["statusId"],
        message: `Unknown status ID "${statusId}" for species "horse".`,
        severity: "error",
      },
    ]);
  }

  // 3. Normalize: age -> ageInMonths (shallow copy, no mutation of input)
  const params: Record<string, unknown> = { ...input };
  if (params.age !== undefined && params.ageInMonths === undefined) {
    params.ageInMonths = params.age;
    delete params.age;
  }

  // 4. Validate ageInMonths (required for all statuses)
  const ageInMonths = params.ageInMonths;
  if (ageInMonths === undefined) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_MISSING_REQUIRED_PARAMETER,
      path: ["ageInMonths"],
      message: "ageInMonths is required.",
      severity: "error",
    });
  } else {
    if (typeof ageInMonths !== "number") {
      issues.push({
        code: HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
        path: ["ageInMonths"],
        message: "ageInMonths must be a number.",
        severity: "error",
      });
    } else {
      if (!Number.isFinite(ageInMonths)) {
        issues.push({
          code: HorseValidationErrorCode.HORSE_NON_FINITE_NUMBER,
          path: ["ageInMonths"],
          message: "ageInMonths must be a finite number.",
          severity: "error",
        });
      } else if (ageInMonths < 0) {
        issues.push({
          code: HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
          path: ["ageInMonths"],
          message: "ageInMonths must be >= 0.",
          severity: "error",
        });
      } else if (ageInMonths < 4) {
        issues.push({
          code: HorseValidationErrorCode.HORSE_AGE_BELOW_FORMULATION_MINIMUM,
          path: ["ageInMonths"],
          message: `Animal is younger than the minimum formulation age (${ageInMonths} months < 4 months).`,
          severity: "error",
        });
      }
    }
  }

  // 5. Validate types of all provided fields
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    validateFieldType(key, value, issues);
  }

  // 6. Numeric bounds
  for (const [key, value] of Object.entries(params)) {
    if (typeof value !== "number") continue;
    validateNumericBounds(key, value, issues);
  }

  // 7. Integer checks for month fields
  const intFields = [
    "pregnantMonth",
    "pregnancyMonth",
    "lactatingMonth",
    "lactationMonth",
  ];
  for (const field of intFields) {
    const value = params[field];
    if (
      value !== undefined &&
      typeof value === "number" &&
      !Number.isInteger(value)
    ) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
        path: [field],
        message: `${field} must be an integer.`,
        severity: "error",
      });
    }
  }

  // 8. Categorize status and validate conditional requirements
  const category = categorizeHorseStatus(statusId);
  const ageInMonthsNum =
    typeof ageInMonths === "number" ? ageInMonths : undefined;
  validateConditionalRequirements(category, params, ageInMonthsNum, issues);

  // 9. Cross-field constraints (only if age is valid)
  if (
    ageInMonthsNum !== undefined &&
    Number.isFinite(ageInMonthsNum) &&
    ageInMonthsNum >= 0
  ) {
    validateCrossFieldConstraints(params, ageInMonthsNum, issues);
  }

  // 10. Return result
  if (issues.length > 0) {
    return failWith(issues);
  }

  return ok({ species, statusId, parameters: params });
}
