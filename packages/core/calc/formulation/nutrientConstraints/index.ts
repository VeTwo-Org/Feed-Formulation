//==========================================================================================//
//  Formulation Domain — Phase 10 CP/DE Nutrient Constraint Barrel                            //
//==========================================================================================//

export {
  buildCrudeProteinConstraint,
  buildDigestibleEnergyConstraint,
  buildHorseNutrientConstraints,
} from "./builder";
export { mapRequirementToBounds } from "./bounds";
export type { BoundMappingResult } from "./bounds";
export type {
  NutrientConstraint,
  NutrientConstraintBounds,
  NutrientConstraintBuildMetadata,
  NutrientConstraintBuildFailure,
  NutrientConstraintBuildResult,
  NutrientConstraintBuildSuccess,
  NutrientConstraintGenerationInput,
  NutrientConstraintNutrient,
  NutrientConstraintProvenance,
  NutrientConstraintRequirementProvenance,
  NutrientConstraintSemantics,
  NutrientConstraintSetFailure,
  NutrientConstraintSetMetadata,
  NutrientConstraintSetResult,
  NutrientConstraintSetSuccess,
  NutrientConstraintTerm,
  NutrientConstraintQuantityBasis,
  NutrientCoefficientUnit,
  NutrientExpressionUnit,
} from "./types";
