import type {
  DecisionVariable,
  DecisionVariableGenerationResult,
} from "../decisionVariables";
import type {
  DfiConstraintGenerationResult,
  DailyFeedIntakeConstraint,
} from "../dfiConstraint";
import type { FormulationErrorEntry } from "../errors";
import type {
  NutrientConstraint,
  NutrientConstraintSetResult,
} from "../nutrientConstraints";

export type LinearConstraint = DailyFeedIntakeConstraint | NutrientConstraint;

export interface LinearConstraintTermRef {
  readonly variableId: string;
  readonly coefficient: number;
}

export interface LinearConstraintValidationView {
  readonly id: string;
  readonly kind: "daily-feed-intake" | "nutrient";
  readonly nutrient?: "cp" | "de";
  readonly expressionUnit: string;
  readonly quantityBasis: "kgAsFedPerDay";
  readonly lowerBound: number | null;
  readonly upperBound: number | null;
  readonly lowerInclusive: boolean;
  readonly upperInclusive: boolean;
  readonly terms: readonly LinearConstraintTermRef[];
}

export interface FeasibilityObjectiveApproval {
  readonly policy: "feasibility";
  readonly approved: true;
  readonly approvalSource: string;
}

export interface CostObjectiveTermInput {
  readonly variableId: string;
  readonly coefficient: number;
  readonly currency: string;
  readonly quantityBasis: "kgAsFedPerDay";
}

export interface CostObjectiveContract {
  readonly currency: string;
  readonly quantityBasis: "kgAsFedPerDay";
  readonly direction: "minimize" | "maximize";
  readonly terms: readonly CostObjectiveTermInput[];
}

export interface CostObjectivePolicy {
  readonly policy: "cost";
  readonly approvalSource: string;
  readonly contract?: CostObjectiveContract;
}

export interface UndecidedObjective {
  readonly policy: "undecided";
}

export type ObjectiveInput =
  | FeasibilityObjectiveApproval
  | CostObjectivePolicy
  | UndecidedObjective
  | undefined;

export interface LinearObjectiveTerm {
  readonly variableId: string;
  readonly coefficient: number;
  readonly unit: string;
  readonly provenance: string;
}

export interface LinearObjective {
  readonly policy: "feasibility" | "cost";
  readonly direction: "minimize" | "maximize";
  readonly terms: readonly LinearObjectiveTerm[];
  readonly expressionUnit: string;
  readonly provenance: {
    readonly policy: "feasibility" | "cost";
    readonly approvalSource: string;
  };
}

export interface ModelMetadata {
  readonly assemblyVersion: "1.0";
  readonly canonicalQuantityBasis: "kgAsFedPerDay";
  readonly variableCount: number;
  readonly constraintCount: number;
  readonly objectivePolicy: "feasibility" | "cost";
  readonly provenance: {
    readonly variables: "phase-08-decision-variables";
    readonly dfi: "phase-09-daily-feed-intake";
    readonly nutrients: "phase-10-cp-de";
    readonly objective: string;
  };
}

export interface FormulationModel {
  readonly variables: readonly DecisionVariable[];
  readonly constraints: readonly LinearConstraint[];
  readonly objective: LinearObjective;
  readonly metadata: ModelMetadata;
}

export interface ModelAssemblyInput {
  readonly variables: DecisionVariableGenerationResult;
  readonly dfi: DfiConstraintGenerationResult;
  readonly nutrients: NutrientConstraintSetResult;
  readonly objective: ObjectiveInput;
}

export interface ModelAssemblySuccess {
  readonly ok: true;
  readonly model: FormulationModel;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly blocking: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
  readonly metadata: ModelMetadata;
}

export interface ModelAssemblyFailure {
  readonly ok: false;
  readonly model: null;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly blocking: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
  readonly metadata: null;
}

export type ModelAssemblyResult = ModelAssemblySuccess | ModelAssemblyFailure;
