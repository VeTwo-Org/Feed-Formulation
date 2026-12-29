//==========================================================================================//
//  Formulation Domain — Phase 07 Nutrient Coefficient Contracts                            //
//  Solver-independent per-feed CP/DE coefficients on the Phase 06 as-fed basis.             //
//==========================================================================================//

import type { NormalizedFormulationInput } from "../types";

export type NutrientId = "cp" | "de";

export type CoefficientQuantityBasis = "kgAsFedPerDay";

export type CoefficientBasis = "asFed";

export const CP_NUTRIENT_ID = "cp" as const;
export const DE_NUTRIENT_ID = "de" as const;

export const CP_NUMERATOR_UNIT = "g" as const;
export const DE_NUMERATOR_UNIT = "Mcal" as const;
export const DENOMINATOR_UNIT = "kg" as const;
export const CP_COEFFICIENT_UNIT = "g/kg" as const;
export const DE_COEFFICIENT_UNIT = "Mcal/kg" as const;

export interface NutrientCoefficient {
  readonly nutrientId: NutrientId;
  readonly value: number;
  readonly numeratorUnit: "g" | "Mcal";
  readonly denominatorUnit: "kg";
  readonly coefficientUnit: "g/kg" | "Mcal/kg";
  readonly basis: CoefficientBasis;
  readonly sourceNormalizedValue: number;
  readonly sourceNormalizedUnit: string;
  readonly sourceNormalizedBasis: CoefficientBasis;
}

export interface FeedNutrientCoefficients {
  readonly selectedItemId: string;
  readonly sourceFeedId: string;
  readonly displayName?: string;
  readonly quantityBasis: CoefficientQuantityBasis;
  readonly cp: NutrientCoefficient;
  readonly de: NutrientCoefficient;
}

export interface NutrientCoefficientGenerationMetadata {
  readonly generatorVersion: "1.0";
  readonly quantityBasis: CoefficientQuantityBasis;
  readonly feedCount: number;
  readonly coefficientCount: number;
  readonly cpCoefficientCount: number;
  readonly deCoefficientCount: number;
  readonly sourceNormalizedFeedCount: number;
}

export interface NutrientCoefficientGenerationSuccess {
  readonly ok: true;
  readonly quantityBasis: CoefficientQuantityBasis;
  readonly feeds: ReadonlyArray<FeedNutrientCoefficients>;
  readonly diagnostics: ReadonlyArray<
    import("../errors").FormulationErrorEntry
  >;
  readonly blocking: ReadonlyArray<import("../errors").FormulationErrorEntry>;
  readonly warnings: ReadonlyArray<import("../errors").FormulationErrorEntry>;
  readonly metadata: NutrientCoefficientGenerationMetadata;
}

export interface NutrientCoefficientGenerationFailure {
  readonly ok: false;
  readonly quantityBasis: CoefficientQuantityBasis | null;
  readonly feeds: null;
  readonly diagnostics: ReadonlyArray<
    import("../errors").FormulationErrorEntry
  >;
  readonly blocking: ReadonlyArray<import("../errors").FormulationErrorEntry>;
  readonly warnings: ReadonlyArray<import("../errors").FormulationErrorEntry>;
  readonly metadata: NutrientCoefficientGenerationMetadata | null;
}

export type NutrientCoefficientGenerationResult =
  NutrientCoefficientGenerationSuccess | NutrientCoefficientGenerationFailure;

export type { NormalizedFormulationInput };
