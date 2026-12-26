//==========================================================================================//
//  Formulation Domain — Phase 11 Model Assembly Public API                              //
//==========================================================================================//

export type {
  CostObjectiveContract,
  CostObjectivePolicy,
  CostObjectiveTermInput,
  FeasibilityObjectiveApproval,
  FormulationModel,
  LinearConstraint,
  LinearConstraintTermRef,
  LinearConstraintValidationView,
  LinearObjective,
  LinearObjectiveTerm,
  ModelAssemblyFailure,
  ModelAssemblyInput,
  ModelAssemblyResult,
  ModelAssemblySuccess,
  ModelMetadata,
  ObjectiveInput,
  UndecidedObjective,
} from "./types";

export type {
  PreSolveAnalysis,
  PreSolveFeasibility,
  PreSolveObjectiveAnalysis,
  PreSolveValidationFailure,
  PreSolveValidationResult,
  PreSolveValidationSuccess,
} from "./validation/types";

export { validateFormulationModel } from "./validation/validate";

export { resolveObjective } from "./objective";
export { assembleFormulationModel } from "./assembly";
