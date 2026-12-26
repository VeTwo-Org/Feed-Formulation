//==========================================================================================//
//  Formulation Domain — Phase 08 Decision Variable Contracts                               //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";

export type VariableDomain = "continuous";
export type VariableQuantityBasis = "kgAsFedPerDay";
export type DecisionVariableBound = number | null; // null = explicitly unbounded

export interface DecisionVariable {
  readonly variableId: string;
  readonly selectedItemId: string;
  readonly sourceFeedId: string;
  readonly displayName?: string;
  readonly kind: "feedQuantity";
  readonly domain: VariableDomain;
  readonly quantityUnit: "kg/day";
  readonly quantityBasis: VariableQuantityBasis;
  readonly lowerBound: number;
  readonly upperBound: DecisionVariableBound;
  readonly coefficientSelectedItemId: string;
}

export interface DecisionVariableGenerationMetadata {
  readonly generatorVersion: "1.0";
  readonly quantityBasis: VariableQuantityBasis;
  readonly variableCount: number;
  readonly unboundedUpperCount: number;
}

export interface DecisionVariableGenerationSuccess {
  readonly ok: true;
  readonly quantityBasis: VariableQuantityBasis;
  readonly variables: ReadonlyArray<DecisionVariable>;
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
  readonly blocking: ReadonlyArray<FormulationErrorEntry>;
  readonly warnings: ReadonlyArray<FormulationErrorEntry>;
  readonly metadata: DecisionVariableGenerationMetadata;
}

export interface DecisionVariableGenerationFailure {
  readonly ok: false;
  readonly quantityBasis: VariableQuantityBasis | null;
  readonly variables: null;
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
  readonly blocking: ReadonlyArray<FormulationErrorEntry>;
  readonly warnings: ReadonlyArray<FormulationErrorEntry>;
  readonly metadata: DecisionVariableGenerationMetadata | null;
}

export type DecisionVariableGenerationResult =
  | DecisionVariableGenerationSuccess
  | DecisionVariableGenerationFailure;