//==========================================================================================//
//  Animal Condition & Status — Resolution Pipeline                                         //
//  Deterministic, no hidden defaults, never silently guesses missing information.         //
//==========================================================================================//

import {
  AnimalConditionError,
  type AnimalConditionInput,
  type AnimalConditionOutput,
  type AnimalConditionResult,
  type AutomaticConditionInput,
  type BreedingStallionCondition,
  type GrowingCondition,
  type GrowingStatus,
  type LactatingCondition,
  type LactatingStatus,
  type MaintainedCondition,
  type MaintainedStatus,
  type ManualConditionInput,
  type PregnantCondition,
  type PregnantStatus,
  type Season,
  type StallionCondition,
  type StallionStatus,
  UNRESOLVED_24MONTH_BOUNDARY,
  type WorkingCondition,
  type WorkingStatus,
} from "./types";
import { validateAnimalConditionInput } from "./schema";

//==========================================================================================//
//  Helpers: derive sub-fields from status strings (manual mode)                            //
//==========================================================================================//

function workIntensityFromStatus(
  status: WorkingStatus,
): "light" | "moderate" | "heavy" | "very_heavy" {
  if (status.startsWith("working_")) {
    return status.replace("working_", "") as
      | "light"
      | "moderate"
      | "heavy"
      | "very_heavy";
  }
  throw new Error(`Unexpected working status: ${status}`);
}

function maintenanceLevelFromStatus(
  status: MaintainedStatus,
): "minimum" | "average" | "high" {
  if (status === "adult_minimum") return "minimum";
  if (status === "adult_average") return "average";
  if (status === "adult_high") return "high";
  throw new Error(`Unexpected maintained status: ${status}`);
}

function pregnantMonthFromStatus(status: PregnantStatus): number {
  const match = status.match(/^pregnant_(\d+)m$/);
  if (!match) throw new Error(`Unexpected pregnant status: ${status}`);
  return parseInt(match[1]!, 10);
}

function lactatingMonthFromStatus(status: LactatingStatus): number {
  const match = status.match(/^lactating_(\d+)m$/);
  if (!match) throw new Error(`Unexpected lactating status: ${status}`);
  return parseInt(match[1]!, 10);
}

function isBreedingFromStatus(status: StallionStatus): boolean {
  return status === "stallions_breeding";
}

//==========================================================================================//
//  Mode A — Manual input resolution                                                        //
//==========================================================================================//

function resolveManualInput(
  input: ManualConditionInput,
): AnimalConditionOutput {
  const { season, status, weightKg } = input;

  let condition:
    | GrowingCondition
    | WorkingCondition
    | MaintainedCondition
    | StallionCondition
    | BreedingStallionCondition
    | PregnantCondition
    | LactatingCondition;

  const growingStatuses: readonly GrowingStatus[] = [
    "growing_4m",
    "growing_6m",
    "growing_12m",
    "growing_18m",
    "growing_18m_light",
    "growing_18m_moderate",
    "growing_24m",
    "growing_24m_light",
    "growing_24m_moderate",
    "growing_24m_heavy",
    "growing_24m_very_heavy",
  ];

  const workingStatuses: readonly WorkingStatus[] = [
    "working_light",
    "working_moderate",
    "working_heavy",
    "working_very_heavy",
  ];

  const maintainedStatuses: readonly MaintainedStatus[] = [
    "adult_minimum",
    "adult_average",
    "adult_high",
  ];

  const stallionStatuses: readonly StallionStatus[] = [
    "stallions_nonbreeding",
    "stallions_breeding",
  ];

  const pregnantStatuses: readonly PregnantStatus[] = [
    "pregnant_1m",
    "pregnant_2m",
    "pregnant_3m",
    "pregnant_4m",
    "pregnant_5m",
    "pregnant_6m",
    "pregnant_7m",
    "pregnant_8m",
    "pregnant_9m",
    "pregnant_10m",
    "pregnant_11m",
  ];

  const lactatingStatuses: readonly LactatingStatus[] = [
    "lactating_1m",
    "lactating_2m",
    "lactating_3m",
    "lactating_4m",
    "lactating_5m",
    "lactating_6m",
  ];

  if (growingStatuses.includes(status as GrowingStatus)) {
    condition = {
      kind: "growing",
      status: status as GrowingStatus,
      ageInMonths: undefined,
    };
  } else if (workingStatuses.includes(status as WorkingStatus)) {
    condition = {
      kind: "working",
      status: status as WorkingStatus,
      workIntensity: workIntensityFromStatus(status as WorkingStatus),
    };
  } else if (maintainedStatuses.includes(status as MaintainedStatus)) {
    condition = {
      kind: "maintained",
      status: status as MaintainedStatus,
      maintenanceLevel: maintenanceLevelFromStatus(status as MaintainedStatus),
    };
  } else if (stallionStatuses.includes(status as StallionStatus)) {
    const stallionStatus = status as StallionStatus;
    if (stallionStatus === "stallions_breeding") {
      condition = {
        kind: "stallion",
        status: stallionStatus,
        sex: "male",
        isBreeding: true,
      };
    } else {
      condition = {
        kind: "stallion",
        status: stallionStatus,
        sex: "male",
        isBreeding: false,
      };
    }
  } else if (pregnantStatuses.includes(status as PregnantStatus)) {
    condition = {
      kind: "pregnant",
      status: status as PregnantStatus,
      sex: "female",
      pregnantMonth: pregnantMonthFromStatus(status as PregnantStatus),
    };
  } else if (lactatingStatuses.includes(status as LactatingStatus)) {
    condition = {
      kind: "lactating",
      status: status as LactatingStatus,
      sex: "female",
      lactatingMonth: lactatingMonthFromStatus(status as LactatingStatus),
    };
  } else {
    throw new Error(`Unknown status string: ${status}`);
  }

  return {
    species: "horse",
    inputMode: "manual",
    season,
    weightKg,
    condition,
  };
}

//==========================================================================================//
//  Mode B — Automatic status resolution                                                    //
//==========================================================================================//

function resolveGrowing(
  input: AutomaticConditionInput,
  age: number,
): GrowingCondition {
  let status: GrowingStatus;

  if (age <= 4) {
    status = "growing_4m";
  } else if (age <= 6) {
    status = "growing_6m";
  } else if (age <= 12) {
    status = "growing_12m";
  } else if (age <= 18) {
    // Ages 13-18: workIntensity is REQUIRED to distinguish growing_18m variants
    if (input.workIntensity === undefined) {
      throw new AnimalConditionError([
        {
          field: "workIntensity",
          code: "UNRESOLVED_CLASSIFICATION",
          message:
            "workIntensity is required to resolve growing status for animals aged 13-18 months. Possible statuses: growing_18m, growing_18m_light, growing_18m_moderate.",
        },
      ]);
    }
    if (input.workIntensity === "light") {
      status = "growing_18m_light";
    } else if (input.workIntensity === "moderate") {
      status = "growing_18m_moderate";
    } else {
      throw new AnimalConditionError([
        {
          field: "workIntensity",
          code: "INVALID_WORK_INTENSITY_FOR_AGE",
          message: `Work intensity "${input.workIntensity}" is not applicable for growing animals aged 13-18 months. Only "light" and "moderate" are supported.`,
        },
      ]);
    }
  } else if (age === 24) {
    // Exactly 24 months: growing_24m (plain, no intensity required)
    if (input.workIntensity !== undefined) {
      throw new AnimalConditionError([
        {
          field: "workIntensity",
          code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
          message:
            "workIntensity is not applicable for growing animals aged exactly 24 months.",
        },
      ]);
    }
    status = "growing_24m";
  } else {
    // Ages 19-23 (age < 24, age > 18): workIntensity is REQUIRED
    if (input.workIntensity === undefined) {
      throw new AnimalConditionError([
        {
          field: "workIntensity",
          code: "UNRESOLVED_CLASSIFICATION",
          message:
            "workIntensity is required to resolve growing status for animals aged 19-23 months. Possible statuses: growing_24m, growing_24m_light, growing_24m_moderate, growing_24m_heavy, growing_24m_very_heavy.",
        },
      ]);
    }
    switch (input.workIntensity) {
      case "light":
        status = "growing_24m_light";
        break;
      case "moderate":
        status = "growing_24m_moderate";
        break;
      case "heavy":
        status = "growing_24m_heavy";
        break;
      case "very_heavy":
        status = "growing_24m_very_heavy";
        break;
    }
  }

  return { kind: "growing", status, ageInMonths: age };
}

function resolveAdultWorker(input: AutomaticConditionInput): WorkingCondition {
  if (input.workIntensity === undefined) {
    throw new AnimalConditionError([
      {
        field: "workIntensity",
        code: "MISSING_WORK_INTENSITY",
        message:
          "workIntensity is required when productionCategory is 'worker'.",
      },
    ]);
  }
  const status = `working_${input.workIntensity}` as WorkingStatus;
  return {
    kind: "working",
    status,
    workIntensity: input.workIntensity,
  };
}

function resolveAdultMaintained(
  input: AutomaticConditionInput,
): MaintainedCondition {
  if (input.maintenanceLevel === undefined) {
    throw new AnimalConditionError([
      {
        field: "maintenanceLevel",
        code: "MISSING_MAINTENANCE_LEVEL",
        message:
          "maintenanceLevel is required when productionCategory is 'maintained'.",
      },
    ]);
  }
  const status = `adult_${input.maintenanceLevel}` as MaintainedStatus;
  return {
    kind: "maintained",
    status,
    maintenanceLevel: input.maintenanceLevel,
  };
}

function resolveAdultBreeder(
  input: AutomaticConditionInput,
):
  | StallionCondition
  | BreedingStallionCondition
  | PregnantCondition
  | LactatingCondition {
  const { sex } = input;

  // Normalize breedingStatus + pregnancyMonth/lactationMonth into internal fields
  const breedingStatus = input.breedingStatus;
  const pregnancyMonth = input.pregnancyMonth ?? input.pregnantMonth;
  const lactationMonth = input.lactationMonth ?? input.lactatingMonth;

  let isBreeding = input.isBreeding;
  let pregMonth = input.pregnantMonth;
  let lacMonth = input.lactatingMonth;

  if (breedingStatus !== undefined) {
    if (breedingStatus === "breeding") {
      if (sex !== "male") {
        throw new AnimalConditionError([
          {
            field: "breedingStatus",
            code: "INVALID_REPRODUCTIVE_STATUS_FOR_SEX",
            message:
              "A female horse cannot receive a stallion breeding status.",
          },
        ]);
      }
      isBreeding = true;
    } else if (breedingStatus === "nonbreeding") {
      if (sex !== "male") {
        throw new AnimalConditionError([
          {
            field: "breedingStatus",
            code: "INVALID_REPRODUCTIVE_STATUS_FOR_SEX",
            message:
              "A female horse cannot receive a stallion breeding status.",
          },
        ]);
      }
      isBreeding = false;
    } else if (breedingStatus === "pregnant") {
      if (sex !== "female") {
        throw new AnimalConditionError([
          {
            field: "breedingStatus",
            code: "INVALID_REPRODUCTIVE_STATUS_FOR_SEX",
            message:
              "A male horse cannot be classified as pregnant or lactating.",
          },
        ]);
      }
      if (pregnancyMonth === undefined) {
        throw new AnimalConditionError([
          {
            field: "pregnancyMonth",
            code: "MISSING_REPRODUCTIVE_STATE",
            message:
              "pregnancyMonth is required when breedingStatus is pregnant.",
          },
        ]);
      }
      pregMonth = pregnancyMonth;
    } else if (breedingStatus === "lactating") {
      if (sex !== "female") {
        throw new AnimalConditionError([
          {
            field: "breedingStatus",
            code: "INVALID_REPRODUCTIVE_STATUS_FOR_SEX",
            message:
              "A male horse cannot be classified as pregnant or lactating.",
          },
        ]);
      }
      if (lactationMonth === undefined) {
        throw new AnimalConditionError([
          {
            field: "lactationMonth",
            code: "MISSING_REPRODUCTIVE_STATE",
            message:
              "lactationMonth is required when breedingStatus is lactating.",
          },
        ]);
      }
      lacMonth = lactationMonth;
    }

    // Check for conflicts with legacy fields
    if (input.isBreeding !== undefined && input.isBreeding !== isBreeding) {
      throw new AnimalConditionError([
        {
          field: "isBreeding",
          code: "CONFLICTING_BREEDING_STATUS",
          message: "isBreeding conflicts with breedingStatus.",
        },
      ]);
    }
    if (
      input.pregnantMonth !== undefined &&
      input.pregnantMonth !== pregMonth
    ) {
      throw new AnimalConditionError([
        {
          field: "pregnantMonth",
          code: "CONFLICTING_BREEDING_STATUS",
          message: "pregnantMonth conflicts with breedingStatus.",
        },
      ]);
    }
    if (
      input.lactatingMonth !== undefined &&
      input.lactatingMonth !== lacMonth
    ) {
      throw new AnimalConditionError([
        {
          field: "lactatingMonth",
          code: "CONFLICTING_BREEDING_STATUS",
          message: "lactatingMonth conflicts with breedingStatus.",
        },
      ]);
    }
  }

  if (sex === "male") {
    if (isBreeding === undefined) {
      throw new AnimalConditionError([
        {
          field: "isBreeding",
          code: "MISSING_IS_BREEDING",
          message: "isBreeding is required for male breeding animals.",
        },
      ]);
    }
    const status: StallionStatus = isBreeding
      ? "stallions_breeding"
      : "stallions_nonbreeding";
    if (isBreeding) {
      return {
        kind: "stallion",
        status,
        sex: "male",
        isBreeding: true,
      };
    }
    return {
      kind: "stallion",
      status,
      sex: "male",
      isBreeding: false,
    };
  }

  if (sex === "female") {
    if (pregMonth !== undefined && lacMonth !== undefined) {
      throw new AnimalConditionError([
        {
          field: "pregnantMonth",
          code: "CONFLICTING_REPRODUCTIVE_STATE",
          message: "Cannot be both pregnant and lactating at the same time.",
        },
        {
          field: "lactatingMonth",
          code: "CONFLICTING_REPRODUCTIVE_STATE",
          message: "Cannot be both pregnant and lactating at the same time.",
        },
      ]);
    }

    if (pregMonth !== undefined) {
      const status = `pregnant_${pregMonth}m` as PregnantStatus;
      return {
        kind: "pregnant",
        status,
        sex: "female",
        pregnantMonth: pregMonth,
      };
    }

    if (lacMonth !== undefined) {
      const status = `lactating_${lacMonth}m` as LactatingStatus;
      return {
        kind: "lactating",
        status,
        sex: "female",
        lactatingMonth: lacMonth,
      };
    }

    throw new AnimalConditionError([
      {
        field: "pregnantMonth",
        code: "MISSING_REPRODUCTIVE_STATE",
        message:
          "pregnantMonth or lactatingMonth is required for female breeding animals.",
      },
    ]);
  }

  if (sex === "gelding") {
    throw new AnimalConditionError([
      {
        field: "sex",
        code: "INVALID_SEX_FOR_BREEDER",
        message: "Geldings cannot be classified as breeders.",
      },
    ]);
  }

  throw new AnimalConditionError([
    {
      field: "sex",
      code: "INVALID_SEX",
      message: `Unknown sex: ${String(sex)}`,
    },
  ]);
}

function resolveAdult(
  input: AutomaticConditionInput,
  age: number,
):
  | WorkingCondition
  | MaintainedCondition
  | StallionCondition
  | BreedingStallionCondition
  | PregnantCondition
  | LactatingCondition {
  const { productionCategory } = input;

  if (productionCategory === undefined) {
    throw new AnimalConditionError([
      {
        field: "productionCategory",
        code: "MISSING_PRODUCTION_CATEGORY",
        message:
          "productionCategory is required for adult animals (age > 24 months).",
      },
    ]);
  }

  switch (productionCategory) {
    case "worker":
      return resolveAdultWorker(input);
    case "maintained":
      return resolveAdultMaintained(input);
    case "breeder":
      return resolveAdultBreeder(input);
    default:
      throw new AnimalConditionError([
        {
          field: "productionCategory",
          code: "INVALID_PRODUCTION_CATEGORY",
          message: `Unknown production category: ${productionCategory as string}`,
        },
      ]);
  }
}

function validateCrossFieldConstraints(input: AutomaticConditionInput): void {
  const { ageInMonths, productionCategory } = input;

  // --- Age <= 24: growing. Adult-only fields must not be present. ---
  if (ageInMonths <= 24) {
    const issues: {
      field: string;
      code: string;
      message: string;
    }[] = [];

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
    checkField("maintenanceLevel", input.maintenanceLevel);
    checkField("sex", input.sex);
    checkField("isBreeding", input.isBreeding);
    checkField("pregnantMonth", input.pregnantMonth);
    checkField("lactatingMonth", input.lactatingMonth);
    checkField("breedingStatus", input.breedingStatus);
    checkField("pregnancyMonth", input.pregnancyMonth);
    checkField("lactationMonth", input.lactationMonth);

    // workIntensity is allowed for ages 13-23 (growth intensity), but not for age exactly 24
    if (ageInMonths === 24) {
      checkField("workIntensity", input.workIntensity);
    }

    if (issues.length > 0) {
      throw new AnimalConditionError(issues);
    }
    return;
  }

  // --- Age > 24: adult. Validate field conflicts by productionCategory. ---

  if (productionCategory === "worker") {
    const issues: {
      field: string;
      code: string;
      message: string;
    }[] = [];
    if (input.maintenanceLevel !== undefined) {
      issues.push({
        field: "maintenanceLevel",
        code: "INVALID_FIELD_FOR_WORKER",
        message:
          "maintenanceLevel is not applicable when productionCategory is 'worker'.",
      });
    }
    if (input.sex !== undefined) {
      issues.push({
        field: "sex",
        code: "INVALID_FIELD_FOR_WORKER",
        message: "sex is not applicable when productionCategory is 'worker'.",
      });
    }
    if (input.isBreeding !== undefined) {
      issues.push({
        field: "isBreeding",
        code: "INVALID_FIELD_FOR_WORKER",
        message:
          "isBreeding is not applicable when productionCategory is 'worker'.",
      });
    }
    if (input.pregnantMonth !== undefined) {
      issues.push({
        field: "pregnantMonth",
        code: "INVALID_FIELD_FOR_WORKER",
        message:
          "pregnantMonth is not applicable when productionCategory is 'worker'.",
      });
    }
    if (input.lactatingMonth !== undefined) {
      issues.push({
        field: "lactatingMonth",
        code: "INVALID_FIELD_FOR_WORKER",
        message:
          "lactatingMonth is not applicable when productionCategory is 'worker'.",
      });
    }
    if (input.breedingStatus !== undefined) {
      issues.push({
        field: "breedingStatus",
        code: "INVALID_FIELD_FOR_WORKER",
        message:
          "breedingStatus is not applicable when productionCategory is 'worker'.",
      });
    }
    if (input.pregnancyMonth !== undefined) {
      issues.push({
        field: "pregnancyMonth",
        code: "INVALID_FIELD_FOR_WORKER",
        message:
          "pregnancyMonth is not applicable when productionCategory is 'worker'.",
      });
    }
    if (input.lactationMonth !== undefined) {
      issues.push({
        field: "lactationMonth",
        code: "INVALID_FIELD_FOR_WORKER",
        message:
          "lactationMonth is not applicable when productionCategory is 'worker'.",
      });
    }
    if (issues.length > 0) {
      throw new AnimalConditionError(issues);
    }
  }

  if (productionCategory === "maintained") {
    const issues: {
      field: string;
      code: string;
      message: string;
    }[] = [];
    if (input.workIntensity !== undefined) {
      issues.push({
        field: "workIntensity",
        code: "INVALID_FIELD_FOR_MAINTAINED",
        message:
          "workIntensity is not applicable when productionCategory is 'maintained'.",
      });
    }
    if (input.sex !== undefined) {
      issues.push({
        field: "sex",
        code: "INVALID_FIELD_FOR_MAINTAINED",
        message:
          "sex is not applicable when productionCategory is 'maintained'.",
      });
    }
    if (input.isBreeding !== undefined) {
      issues.push({
        field: "isBreeding",
        code: "INVALID_FIELD_FOR_MAINTAINED",
        message:
          "isBreeding is not applicable when productionCategory is 'maintained'.",
      });
    }
    if (input.pregnantMonth !== undefined) {
      issues.push({
        field: "pregnantMonth",
        code: "INVALID_FIELD_FOR_MAINTAINED",
        message:
          "pregnantMonth is not applicable when productionCategory is 'maintained'.",
      });
    }
    if (input.lactatingMonth !== undefined) {
      issues.push({
        field: "lactatingMonth",
        code: "INVALID_FIELD_FOR_MAINTAINED",
        message:
          "lactatingMonth is not applicable when productionCategory is 'maintained'.",
      });
    }
    if (input.breedingStatus !== undefined) {
      issues.push({
        field: "breedingStatus",
        code: "INVALID_FIELD_FOR_MAINTAINED",
        message:
          "breedingStatus is not applicable when productionCategory is 'maintained'.",
      });
    }
    if (input.pregnancyMonth !== undefined) {
      issues.push({
        field: "pregnancyMonth",
        code: "INVALID_FIELD_FOR_MAINTAINED",
        message:
          "pregnancyMonth is not applicable when productionCategory is 'maintained'.",
      });
    }
    if (input.lactationMonth !== undefined) {
      issues.push({
        field: "lactationMonth",
        code: "INVALID_FIELD_FOR_MAINTAINED",
        message:
          "lactationMonth is not applicable when productionCategory is 'maintained'.",
      });
    }
    if (issues.length > 0) {
      throw new AnimalConditionError(issues);
    }
  }

  if (productionCategory === "breeder") {
    const { sex } = input;
    const issues: {
      field: string;
      code: string;
      message: string;
    }[] = [];

    if (sex === "male") {
      if (input.pregnantMonth !== undefined) {
        issues.push({
          field: "pregnantMonth",
          code: "INVALID_FIELD_FOR_MALE",
          message: "pregnantMonth is not applicable to male horses.",
        });
      }
      if (input.lactatingMonth !== undefined) {
        issues.push({
          field: "lactatingMonth",
          code: "INVALID_FIELD_FOR_MALE",
          message: "lactatingMonth is not applicable to male horses.",
        });
      }
      if (input.pregnancyMonth !== undefined) {
        issues.push({
          field: "pregnancyMonth",
          code: "INVALID_FIELD_FOR_MALE",
          message: "pregnancyMonth is not applicable to male horses.",
        });
      }
      if (input.lactationMonth !== undefined) {
        issues.push({
          field: "lactationMonth",
          code: "INVALID_FIELD_FOR_MALE",
          message: "lactationMonth is not applicable to male horses.",
        });
      }
      if (input.workIntensity !== undefined) {
        issues.push({
          field: "workIntensity",
          code: "INVALID_FIELD_FOR_BREEDER",
          message:
            "workIntensity is not applicable when productionCategory is 'breeder'.",
        });
      }
      if (input.maintenanceLevel !== undefined) {
        issues.push({
          field: "maintenanceLevel",
          code: "INVALID_FIELD_FOR_BREEDER",
          message:
            "maintenanceLevel is not applicable when productionCategory is 'breeder'.",
        });
      }
    }

    if (sex === "female") {
      if (input.isBreeding !== undefined) {
        issues.push({
          field: "isBreeding",
          code: "INVALID_FIELD_FOR_FEMALE",
          message: "isBreeding is not applicable to female horses.",
        });
      }
      if (input.workIntensity !== undefined) {
        issues.push({
          field: "workIntensity",
          code: "INVALID_FIELD_FOR_BREEDER",
          message:
            "workIntensity is not applicable when productionCategory is 'breeder'.",
        });
      }
      if (input.maintenanceLevel !== undefined) {
        issues.push({
          field: "maintenanceLevel",
          code: "INVALID_FIELD_FOR_BREEDER",
          message:
            "maintenanceLevel is not applicable when productionCategory is 'breeder'.",
        });
      }
    }

    if (issues.length > 0) {
      throw new AnimalConditionError(issues);
    }
  }
}

function resolveAutomaticInput(
  input: AutomaticConditionInput,
): AnimalConditionOutput {
  validateCrossFieldConstraints(input);

  const { season, weightKg, ageInMonths } = input;

  let condition:
    | GrowingCondition
    | WorkingCondition
    | MaintainedCondition
    | StallionCondition
    | BreedingStallionCondition
    | PregnantCondition
    | LactatingCondition;

  if (ageInMonths <= 24) {
    condition = resolveGrowing(input, ageInMonths);
  } else {
    // age > 24: adult
    condition = resolveAdult(input, ageInMonths);
  }

  return {
    species: "horse",
    inputMode: "automatic",
    season,
    weightKg,
    ageInMonths,
    condition,
  };
}

//==========================================================================================//
//  Public entry point                                                                      //
//==========================================================================================//

export function resolveAnimalCondition(input: unknown): AnimalConditionResult {
  // Step 1: Schema validation (catches type/shape errors)
  const schemaResult = validateAnimalConditionInput(input);
  if (!schemaResult.ok) {
    const issues = schemaResult.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message,
    }));
    return {
      ok: false,
      error: new AnimalConditionError(issues),
    };
  }

  const data = schemaResult.data;

  try {
    // Step 2: Mode dispatch
    if (data.mode === "manual") {
      const output = resolveManualInput(data);
      return { ok: true, output };
    }

    // data.mode === "automatic"
    const output = resolveAutomaticInput(data);
    return { ok: true, output };
  } catch (error) {
    if (error instanceof AnimalConditionError) {
      return { ok: false, error };
    }
    throw error;
  }
}

//==========================================================================================//
//  Type guard exports                                                                      //
//==========================================================================================//

export function isGrowingCondition(
  condition:
    | GrowingCondition
    | WorkingCondition
    | MaintainedCondition
    | StallionCondition
    | BreedingStallionCondition
    | PregnantCondition
    | LactatingCondition,
): condition is GrowingCondition {
  return condition.kind === "growing";
}

export function isWorkingCondition(
  condition:
    | GrowingCondition
    | WorkingCondition
    | MaintainedCondition
    | StallionCondition
    | BreedingStallionCondition
    | PregnantCondition
    | LactatingCondition,
): condition is WorkingCondition {
  return condition.kind === "working";
}

export function isMaintainedCondition(
  condition:
    | GrowingCondition
    | WorkingCondition
    | MaintainedCondition
    | StallionCondition
    | BreedingStallionCondition
    | PregnantCondition
    | LactatingCondition,
): condition is MaintainedCondition {
  return condition.kind === "maintained";
}

export function isStallionCondition(
  condition:
    | GrowingCondition
    | WorkingCondition
    | MaintainedCondition
    | StallionCondition
    | BreedingStallionCondition
    | PregnantCondition
    | LactatingCondition,
): condition is StallionCondition {
  return condition.kind === "stallion";
}

export function isPregnantCondition(
  condition:
    | GrowingCondition
    | WorkingCondition
    | MaintainedCondition
    | StallionCondition
    | BreedingStallionCondition
    | PregnantCondition
    | LactatingCondition,
): condition is PregnantCondition {
  return condition.kind === "pregnant";
}

export function isLactatingCondition(
  condition:
    | GrowingCondition
    | WorkingCondition
    | MaintainedCondition
    | StallionCondition
    | BreedingStallionCondition
    | PregnantCondition
    | LactatingCondition,
): condition is LactatingCondition {
  return condition.kind === "lactating";
}

// Re-export the unresolved boundary symbol for documentation/reference
export { UNRESOLVED_24MONTH_BOUNDARY };
