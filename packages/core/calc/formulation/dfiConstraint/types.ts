//==========================================================================================//
//  Formulation Domain — Phase 09 DFI Constraint Contracts                                  //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import type { NormalizedDFIBound } from "../types";

export interface DfiConstraintTerm {
  readonly variableId: string;
  readonly selectedItemId: string;
  readonly coefficient: number;
}

export interface DailyFeedIntakeConstraint {
  readonly id: string;
  readonly kind: "daily-feed-intake";
  readonly lowerBound: number;
  readonly upperBound: number;
  readonly quantityUnit: "kg/day";
  readonly quantityBasis: "kgAsFedPerDay";
  readonly terms: ReadonlyArray<DfiConstraintTerm>;
}

export interface DfiConstraintGenerationInput {
  readonly variables: ReadonlyArray<{
    readonly variableId: string;
    readonly selectedItemId: string;
    readonly quantityUnit: string;
    readonly quantityBasis: string;
  }>;
  readonly dfiLower: NormalizedDFIBound;
  readonly dfiUpper: NormalizedDFIBound;
}

export interface DfiConstraintGenerationMetadata {
  readonly generatorVersion: "1.0";
  readonly quantityBasis: "kgAsFedPerDay";
  readonly termCount: number;
  readonly lowerBound: number;
  readonly upperBound: number;
}

export interface DfiConstraintGenerationSuccess {
  readonly ok: true;
  readonly constraint: DailyFeedIntakeConstraint;
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
  readonly blocking: ReadonlyArray<FormulationErrorEntry>;
  readonly warnings: ReadonlyArray<FormulationErrorEntry>;
  readonly metadata: DfiConstraintGenerationMetadata;
}

export interface DfiConstraintGenerationFailure {
  readonly ok: false;
  readonly constraint: null;
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
  readonly blocking: ReadonlyArray<FormulationErrorEntry>;
  readonly warnings: ReadonlyArray<FormulationErrorEntry>;
  readonly metadata: DfiConstraintGenerationMetadata | null;
}

export type DfiConstraintGenerationResult =
  | DfiConstraintGenerationSuccess
  | DfiConstraintGenerationFailure;