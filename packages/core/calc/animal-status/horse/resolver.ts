//==========================================================================================//
//  Animal Status — Horse Resolver                                                          //
//  Horse-specific status calculation rules, migrated from animal-condition.                //
//  Contains no shared-engine logic — only horse rules.                                     //
//==========================================================================================//

import { AnimalStatusError, AnimalStatusErrorCode } from "../types";
import type { HorseParameters } from "./schema";
import { HorseParameterSchema } from "./schema";
import { loadHorseStatusDefinitions, HORSE_STATUS_IDS } from "./definitions";
import {
  isTracingEnabled,
  recordCalculation,
  type TraceContext,
} from "../../workflow/trace";
import type { StepId } from "../../workflow/schema";

// -----------------------------------------------------------------------------
// Helpers: derive sub-fields from status strings
// -----------------------------------------------------------------------------

function pregnantMonthFromStatus(status: string): number {
  const match = status.match(/^pregnant_(\d+)m$/);
  if (!match) throw new Error(`Unexpected pregnant status: ${status}`);
  return parseInt(match[1]!, 10);
}

function lactatingMonthFromStatus(status: string): number {
  const match = status.match(/^lactating_(\d+)m$/);
  if (!match) throw new Error(`Unexpected lactating status: ${status}`);
  return parseInt(match[1]!, 10);
}

// -----------------------------------------------------------------------------
// Growing status resolution (age <= 24 months)
// -----------------------------------------------------------------------------

function resolveGrowing(
  params: HorseParameters,
  age: number,
): { readonly statusId: string; readonly metadata?: Record<string, unknown> } {
  let statusId: string;

  if (age <= 4) {
    statusId = "growing_4m";
  } else if (age <= 6) {
    statusId = "growing_6m";
  } else if (age <= 12) {
    statusId = "growing_12m";
  } else if (age <= 18) {
    if (params.workIntensity === undefined) {
      statusId = "growing_18m";
    } else if (params.workIntensity === "light") {
      statusId = "growing_18m_light";
    } else if (params.workIntensity === "moderate") {
      statusId = "growing_18m_moderate";
    } else {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: `Work intensity "${params.workIntensity}" is not applicable for growing animals aged 13-18 months. Only "light" and "moderate" are supported.`,
        field: "workIntensity",
      });
    }
  } else if (age === 24) {
    if (params.workIntensity !== undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message:
          "workIntensity is not applicable for growing animals aged exactly 24 months.",
        field: "workIntensity",
      });
    }
    statusId = "growing_24m";
  } else {
    // Ages 19-23
    if (params.workIntensity === undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message:
          "workIntensity is required to resolve growing status for animals aged 19-23 months, " +
          "but cannot be derived from the six input fields.",
        field: "workIntensity",
        parameterDetails: {
          age,
          possibleStatuses: [
            "growing_24m",
            "growing_24m_light",
            "growing_24m_moderate",
            "growing_24m_heavy",
            "growing_24m_very_heavy",
          ],
        },
      });
    }
    switch (params.workIntensity) {
      case "light":
        statusId = "growing_24m_light";
        break;
      case "moderate":
        statusId = "growing_24m_moderate";
        break;
      case "heavy":
        statusId = "growing_24m_heavy";
        break;
      case "very_heavy":
        statusId = "growing_24m_very_heavy";
        break;
    }
  }

  return { statusId, metadata: { ageInMonths: age, pathway: "growing" } };
}

// -----------------------------------------------------------------------------
// Adult worker (age > 24 months)
// -----------------------------------------------------------------------------

function resolveAdultWorker(params: HorseParameters): {
  readonly statusId: string;
  readonly metadata?: Record<string, unknown>;
} {
  if (params.workIntensity === undefined) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message:
        "workIntensity is required when productionCategory is 'worker' but " +
        "cannot be derived from the six input fields.",
      field: "workIntensity",
    });
  }
  return {
    statusId: `working_${params.workIntensity}`,
    metadata: { pathway: "working", workIntensity: params.workIntensity },
  };
}

// -----------------------------------------------------------------------------
// Adult maintained (age > 24 months)
// -----------------------------------------------------------------------------

function resolveAdultMaintained(params: HorseParameters): {
  readonly statusId: string;
  readonly metadata?: Record<string, unknown>;
} {
  if (params.maintenanceLevel === undefined) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message:
        "maintenanceLevel is required when productionCategory is 'maintained' but " +
        "cannot be derived from the six input fields.",
      field: "maintenanceLevel",
    });
  }
  return {
    statusId: `adult_${params.maintenanceLevel}`,
    metadata: {
      pathway: "maintained",
      maintenanceLevel: params.maintenanceLevel,
    },
  };
}

// -----------------------------------------------------------------------------
// Adult breeder (age > 24 months)
// -----------------------------------------------------------------------------

function resolveAdultBreeder(params: HorseParameters): {
  readonly statusId: string;
  readonly metadata?: Record<string, unknown>;
} {
  const { sex } = params;

  // Normalize breedingStatus + pregnancyMonth/lactationMonth into internal fields
  const breedingStatus = params.breedingStatus;
  const pregnancyMonth = params.pregnancyMonth ?? params.pregnantMonth;
  const lactationMonth = params.lactationMonth ?? params.lactatingMonth;

  let isBreeding = params.isBreeding;
  let pregMonth = pregnancyMonth;
  let lacMonth = lactationMonth;

  if (breedingStatus !== undefined) {
    if (breedingStatus === "breeding") {
      if (sex !== "male") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A female horse cannot receive a stallion breeding status.",
          field: "breedingStatus",
        });
      }
      isBreeding = true;
    } else if (breedingStatus === "nonbreeding") {
      if (sex !== "male") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A female horse cannot receive a stallion breeding status.",
          field: "breedingStatus",
        });
      }
      isBreeding = false;
    } else if (breedingStatus === "pregnant") {
      if (sex !== "female") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message:
            "A male horse cannot be classified as pregnant or lactating.",
          field: "breedingStatus",
        });
      }
      if (pregnancyMonth === undefined) {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
          message:
            "pregnancyMonth is required when breedingStatus is pregnant but " +
            "cannot be derived from the six input fields.",
          field: "pregnancyMonth",
        });
      }
      pregMonth = pregnancyMonth;
    } else if (breedingStatus === "lactating") {
      if (sex !== "female") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message:
            "A male horse cannot be classified as pregnant or lactating.",
          field: "breedingStatus",
        });
      }
      if (lactationMonth === undefined) {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
          message:
            "lactationMonth is required when breedingStatus is lactating but " +
            "cannot be derived from the six input fields.",
          field: "lactationMonth",
        });
      }
      lacMonth = lactationMonth;
    }

    // Check for conflicts with legacy fields
    if (params.isBreeding !== undefined && params.isBreeding !== isBreeding) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "isBreeding conflicts with breedingStatus.",
        field: "isBreeding",
      });
    }
    if (
      params.pregnantMonth !== undefined &&
      params.pregnantMonth !== pregMonth
    ) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "pregnantMonth conflicts with breedingStatus.",
        field: "pregnantMonth",
      });
    }
    if (
      params.lactatingMonth !== undefined &&
      params.lactatingMonth !== lacMonth
    ) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "lactatingMonth conflicts with breedingStatus.",
        field: "lactatingMonth",
      });
    }
  }

  if (sex === "male") {
    if (isBreeding === undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message:
          "isBreeding is required for male breeding animals but cannot be " +
          "derived from the six input fields.",
        field: "isBreeding",
      });
    }
    const statusId = isBreeding
      ? "stallions_breeding"
      : "stallions_nonbreeding";
    return {
      statusId,
      metadata: {
        pathway: "breeder",
        sex: "male",
        isBreeding,
      },
    };
  }

  if (sex === "female") {
    if (pregMonth !== undefined && lacMonth !== undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Cannot be both pregnant and lactating at the same time.",
        field: "pregnantMonth",
        parameterDetails: { lactatingMonth: lacMonth },
      });
    }

    if (pregMonth !== undefined) {
      const statusId = `pregnant_${pregMonth}m`;
      return {
        statusId,
        metadata: {
          pathway: "breeder",
          sex: "female",
          pregnantMonth: pregMonth,
        },
      };
    }

    if (lacMonth !== undefined) {
      const statusId = `lactating_${lacMonth}m`;
      return {
        statusId,
        metadata: {
          pathway: "breeder",
          sex: "female",
          lactatingMonth: lacMonth,
        },
      };
    }

    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message:
        "pregnantMonth or lactatingMonth is required for female breeding animals " +
        "but cannot be derived from the six input fields.",
      field: "pregnantMonth",
    });
  }

  if (sex === "gelding") {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: "Geldings cannot be classified as breeders.",
      field: "sex",
    });
  }

  throw new AnimalStatusError({
    code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
    message: `Unknown sex: ${String(sex)}`,
    field: "sex",
  });
}

// -----------------------------------------------------------------------------
// Cross-field validation
// -----------------------------------------------------------------------------

function validateCrossFieldConstraints(params: HorseParameters): void {
  const { ageInMonths, productionCategory } = params;

  if (ageInMonths === undefined) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "ageInMonths is required.",
      field: "ageInMonths",
    });
  }

  // Age <= 24: growing. Adult-only fields must not be present.
  if (ageInMonths <= 24) {
    const issues: { field: string; code: string; message: string }[] = [];

    const checkField = (field: string, value: unknown): void => {
      if (value !== undefined) {
        issues.push({
          field,
          code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
          message: `${field} is not applicable for growing animals (age <= 24 months).`,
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
        field: "workIntensity",
        code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
        message:
          "workIntensity is not applicable for growing animals aged exactly 24 months.",
      });
    }

    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Adult-only fields supplied for a growing animal.",
        parameterDetails: { issues },
      });
    }
    return;
  }

  // Age > 24: adult. Validate field conflicts by productionCategory.
  if (productionCategory === "worker") {
    const issues: { field: string; code: string; message: string }[] = [];
    const add = (field: string, message: string) => {
      issues.push({ field, code: "INVALID_FIELD_FOR_WORKER", message });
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
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message:
          "Contradictory fields supplied for worker production category.",
        parameterDetails: { issues },
      });
    }
  }

  if (productionCategory === "maintained") {
    const issues: { field: string; code: string; message: string }[] = [];
    const add = (field: string, message: string) => {
      issues.push({ field, code: "INVALID_FIELD_FOR_MAINTAINED", message });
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
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message:
          "Contradictory fields supplied for maintained production category.",
        parameterDetails: { issues },
      });
    }
  }

  if (productionCategory === "breeder") {
    const { sex } = params;
    const issues: { field: string; code: string; message: string }[] = [];
    const add = (field: string, code: string, message: string) => {
      issues.push({ field, code, message });
    };

    if (sex === "male") {
      if (params.pregnantMonth !== undefined) {
        add(
          "pregnantMonth",
          "INVALID_FIELD_FOR_MALE",
          "pregnantMonth is not applicable to male horses.",
        );
      }
      if (params.lactatingMonth !== undefined) {
        add(
          "lactatingMonth",
          "INVALID_FIELD_FOR_MALE",
          "lactatingMonth is not applicable to male horses.",
        );
      }
      if (params.pregnancyMonth !== undefined) {
        add(
          "pregnancyMonth",
          "INVALID_FIELD_FOR_MALE",
          "pregnancyMonth is not applicable to male horses.",
        );
      }
      if (params.lactationMonth !== undefined) {
        add(
          "lactationMonth",
          "INVALID_FIELD_FOR_MALE",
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
          "INVALID_FIELD_FOR_MALE",
          "breedingStatus pregnant or lactating is not applicable to male horses.",
        );
      }
      if (params.workIntensity !== undefined) {
        add(
          "workIntensity",
          "INVALID_FIELD_FOR_BREEDER",
          "workIntensity is not applicable when productionCategory is 'breeder'.",
        );
      }
      if (params.maintenanceLevel !== undefined) {
        add(
          "maintenanceLevel",
          "INVALID_FIELD_FOR_BREEDER",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'.",
        );
      }
    }

    if (sex === "female") {
      if (params.isBreeding !== undefined) {
        add(
          "isBreeding",
          "INVALID_FIELD_FOR_FEMALE",
          "isBreeding is not applicable to female horses.",
        );
      }
      if (
        params.breedingStatus !== undefined &&
        (params.breedingStatus === "breeding" ||
          params.breedingStatus === "nonbreeding")
      ) {
        add(
          "breedingStatus",
          "INVALID_FIELD_FOR_FEMALE",
          "breedingStatus breeding or nonbreeding is not applicable to female horses.",
        );
      }
      if (params.workIntensity !== undefined) {
        add(
          "workIntensity",
          "INVALID_FIELD_FOR_BREEDER",
          "workIntensity is not applicable when productionCategory is 'breeder'.",
        );
      }
      if (params.maintenanceLevel !== undefined) {
        add(
          "maintenanceLevel",
          "INVALID_FIELD_FOR_BREEDER",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'.",
        );
      }
    }

    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message:
          "Contradictory fields supplied for breeder production category.",
        parameterDetails: { issues },
      });
    }
  }
}

// -----------------------------------------------------------------------------
// Horse resolver entry point
// -----------------------------------------------------------------------------

export function resolveHorseStatus(
  parameters: Record<string, unknown>,
  traceContext?: TraceContext,
): {
  readonly statusId: string;
  readonly metadata?: Record<string, unknown>;
} {
  // Normalize universal field name 'age' to internal 'ageInMonths'
  const normalizedParams: Record<string, unknown> = { ...parameters };
  if (
    normalizedParams.age !== undefined &&
    normalizedParams.ageInMonths === undefined
  ) {
    normalizedParams.ageInMonths = normalizedParams.age;
    delete normalizedParams.age;
  }

  // Validate parameters against the horse schema (includes `working` boolean)
  const parseResult = HorseParameterSchema.safeParse(normalizedParams);
  if (!parseResult.success) {
    const issues = parseResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message,
    }));
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: "Horse parameter validation failed.",
      parameterDetails: { issues },
    });
  }

  const params = parseResult.data as HorseParameters;

  // Derive productionCategory from 'working' for adults only (six-input contract).
  // Growing animals do not use productionCategory; it is rejected by cross-field validation.
  if (
    typeof params.ageInMonths === "number" &&
    params.ageInMonths > 24 &&
    params.productionCategory === undefined &&
    params.working !== undefined
  ) {
    params.productionCategory = params.working ? "worker" : "maintained";
  }

  // Cross-field validation
  validateCrossFieldConstraints(params);

  const { ageInMonths, productionCategory } = params;

  if (ageInMonths === undefined) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "ageInMonths is required.",
      field: "ageInMonths",
    });
  }

  // Growing pathway (age <= 24) or adult pathway (age > 24).
  let resolution: {
    readonly statusId: string;
    readonly metadata?: Record<string, unknown>;
  };
  if (ageInMonths <= 24) {
    resolution = resolveGrowing(params, ageInMonths);
  } else {
    if (productionCategory === undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message:
          "Cannot determine production category from the six input fields. " +
          "Provide productionCategory explicitly (worker/maintained/breeder).",
        field: "productionCategory",
      });
    }
    switch (productionCategory) {
      case "worker":
        resolution = resolveAdultWorker(params);
        break;
      case "maintained":
        resolution = resolveAdultMaintained(params);
        break;
      case "breeder":
        resolution = resolveAdultBreeder(params);
        break;
      default:
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: `Unknown production category: ${String(productionCategory)}`,
          field: "productionCategory",
        });
    }
  }

  // Record the status-resolution calculation observationally.
  if (traceContext && isTracingEnabled(traceContext)) {
    const operands = new Map<string, unknown>([
      ["ageInMonths", params.ageInMonths],
      ["productionCategory", params.productionCategory],
      ["workIntensity", params.workIntensity],
      ["maintenanceLevel", params.maintenanceLevel],
      ["sex", params.sex],
      ["isBreeding", params.isBreeding],
      ["breedingStatus", params.breedingStatus],
      ["pregnantMonth", params.pregnantMonth],
      ["lactatingMonth", params.lactatingMonth],
      ["pregnancyMonth", params.pregnancyMonth],
      ["lactationMonth", params.lactationMonth],
    ]);
    recordCalculation({
      context: traceContext!,
      stepId: "ANIMAL_STATUS-06" as StepId,
      formulaId: "ANIMAL_STATUS-FORMULA-01",
      expression: "statusId = resolveHorseStatus(speciesParams)",
      operands,
      substitutedValues: operands,
      intermediateResults: [],
      finalResult: resolution.statusId,
      outputUnit: undefined,
      producingStepId: "ANIMAL_STATUS-06" as StepId,
    });
  }

  return resolution;
}

// -----------------------------------------------------------------------------
// Species resolver config (for registry registration)
// -----------------------------------------------------------------------------

export const horseResolverConfig = {
  species: "horse" as const,
  parameterSchema: HorseParameterSchema,
  requiredParameters: ["ageInMonths"],
  optionalParameters: [
    "productionCategory",
    "workIntensity",
    "maintenanceLevel",
    "sex",
    "isBreeding",
    "pregnantMonth",
    "lactatingMonth",
    "breedingStatus",
    "pregnancyMonth",
    "lactationMonth",
  ],
  resolveStatusId: resolveHorseStatus,
  loadDefinitions: loadHorseStatusDefinitions,
};
