//==========================================================================================//
//  Formulation Domain — Phase 13 Solver Adapter Public Barrel                          //
//  Public entry point: solveFormulationModel plus its result/backend contracts.         //
//==========================================================================================//

export { solveFormulationModel } from "./solve";

export type {
  BackendTolerances,
  SolveFormulationModelOptions,
  SolverAcceptedSolution,
  SolverBackend,
  SolverBackendResult,
  SolverBackendStatus,
  SolverCandidateSolution,
  SolverFailureStage,
  SolverInput,
  SolverOutcome,
  SolverResult,
  SolutionVerification,
  SolutionVerificationTolerances,
} from "./types";
