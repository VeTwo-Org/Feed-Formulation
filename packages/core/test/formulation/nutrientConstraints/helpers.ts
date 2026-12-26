//==========================================================================================//
//  Formulation Domain — Phase 10 Test Helpers                                                //
//  Real upstream fixtures plus clearly labeled synthetic CP/DE coefficient fixtures.         //
//==========================================================================================//

import type { FormulationRequest } from "../../../calc/formulation/types";
import type { NormalizedFormulationInput } from "../../../calc/formulation/types";
import type {
  FeedNutrientCoefficients,
  NutrientCoefficient,
  NutrientCoefficientGenerationSuccess,
} from "../../../calc/formulation/coefficients";
import type {
  DecisionVariable,
  DecisionVariableGenerationSuccess,
} from "../../../calc/formulation/decisionVariables";
import type {
  NormalizationTraceability,
  NormalizedCPCoefficient,
  NormalizedDECoefficient,
  NormalizedDFIBound,
  Requirement,
} from "../../../calc/formulation/types";
import type {
  NutrientConstraintGenerationInput,
  NutrientConstraint,
} from "../../../calc/formulation/nutrientConstraints";
import { generateNutrientCoefficients } from "../../../calc/formulation/coefficients";
import { generateDecisionVariables } from "../../../calc/formulation/decisionVariables";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { real500Request } from "../normalization/helpers";

// -----------------------------------------------------------------------------
// Synthetic feeds and input construction
// -----------------------------------------------------------------------------

export interface SyntheticFeed {
  readonly itemId: string;
  readonly feedId: string;
  readonly displayName?: string;
  readonly cp: number;
  readonly de: number;
}

export interface SyntheticInputOptions {
  readonly reverseVariables?: boolean;
  readonly reverseCoefficients?: boolean;
  readonly dfiLower?: NormalizedDFIBound;
  readonly dfiUpper?: NormalizedDFIBound;
  readonly variableBounds?: readonly SyntheticVariableBound[];
}

export interface SyntheticVariableBound {
  readonly lower: number;
  readonly upper: number | null;
}

function makeTraceability(
  itemId: string,
  feedId: string,
  value: number,
  unit: string,
  fieldPath: string,
  source = "synthetic fixture (clearly labeled)",
): NormalizationTraceability {
  return {
    originalValue: value,
    originalUnit: unit,
    originalBasis: "asFed",
    normalizedValue: value,
    normalizedUnit: unit,
    normalizedBasis: "asFed",
    feedId,
    itemId,
    fieldPath,
    source,
    transform: "none",
  };
}

function makeNormalizedCoefficient(
  itemId: string,
  feedId: string,
  nutrient: "cp" | "de",
  value: number,
): NormalizedCPCoefficient | NormalizedDECoefficient {
  const unit = nutrient === "cp" ? "g/kg" : "Mcal/kg";
  return {
    feedId,
    itemId,
    value,
    unit,
    basis: "asFed",
    traceability: makeTraceability(
      itemId,
      feedId,
      value,
      unit,
      `synthetic.${nutrient}`,
    ),
  } as NormalizedCPCoefficient | NormalizedDECoefficient;
}

function makeCoefficient(
  nutrient: "cp" | "de",
  value: number,
): NutrientCoefficient {
  return {
    nutrientId: nutrient,
    value,
    numeratorUnit: nutrient === "cp" ? "g" : "Mcal",
    denominatorUnit: "kg",
    coefficientUnit: nutrient === "cp" ? "g/kg" : "Mcal/kg",
    basis: "asFed",
    sourceNormalizedValue: value,
    sourceNormalizedUnit: nutrient === "cp" ? "g/kg" : "Mcal/kg",
    sourceNormalizedBasis: "asFed",
  };
}

function makeDfBound(
  value: number,
  semantics: "minimum" | "maximum",
): NormalizedDFIBound {
  return {
    value,
    unit: "kg/day",
    basis: "asFed",
    semantics,
    traceability: makeTraceability(
      "dfi",
      "horse",
      value,
      "kg/day",
      "synthetic.dfi",
    ),
  };
}

export function makeSyntheticInput(
  feeds: readonly SyntheticFeed[],
  cpRequirement: Requirement<number>,
  deRequirement: Requirement<number>,
  options: SyntheticInputOptions = {},
): NutrientConstraintGenerationInput {
  const orderedFeeds = options.reverseCoefficients
    ? [...feeds].reverse()
    : feeds;
  const orderedVariables = options.reverseVariables
    ? [...feeds].reverse()
    : feeds;

  const normalized: NormalizedFormulationInput = {
    horse: {
      species: "horse",
      statusId: "synthetic",
      weightKg: 500,
      source: "synthetic fixture (clearly labeled)",
    },
    quantityBasis: "kgAsFedPerDay",
    feeds: feeds.map((feed) => ({
      itemId: feed.itemId,
      feedId: feed.feedId,
      displayName: feed.feedId,
    })),
    cpCoefficients: feeds.map(
      (feed) =>
        makeNormalizedCoefficient(
          feed.itemId,
          feed.feedId,
          "cp",
          feed.cp,
        ) as NormalizedCPCoefficient,
    ),
    deCoefficients: feeds.map(
      (feed) =>
        makeNormalizedCoefficient(
          feed.itemId,
          feed.feedId,
          "de",
          feed.de,
        ) as NormalizedDECoefficient,
    ),
    dfiLower: options.dfiLower ?? makeDfBound(0, "minimum"),
    dfiUpper: options.dfiUpper ?? makeDfBound(100, "maximum"),
    cpRequirement,
    deRequirement,
    traceability: [],
  };

  const coefficientFeeds: FeedNutrientCoefficients[] = orderedFeeds.map(
    (feed) => ({
      selectedItemId: feed.itemId,
      sourceFeedId: feed.feedId,
      displayName: feed.displayName ?? feed.feedId,
      quantityBasis: "kgAsFedPerDay",
      cp: makeCoefficient("cp", feed.cp),
      de: makeCoefficient("de", feed.de),
    }),
  );

  const coefficients: NutrientCoefficientGenerationSuccess = {
    ok: true,
    quantityBasis: "kgAsFedPerDay",
    feeds: coefficientFeeds,
    diagnostics: [],
    blocking: [],
    warnings: [],
    metadata: {
      generatorVersion: "1.0",
      quantityBasis: "kgAsFedPerDay",
      feedCount: coefficientFeeds.length,
      coefficientCount: coefficientFeeds.length * 2,
      cpCoefficientCount: coefficientFeeds.length,
      deCoefficientCount: coefficientFeeds.length,
      sourceNormalizedFeedCount: coefficientFeeds.length,
    },
  };

  const variables: DecisionVariable[] = orderedVariables.map((feed, index) => {
    const bounds = options.variableBounds?.[index] ?? { lower: 0, upper: null };
    return {
      variableId: `feedQty:${feed.itemId}`,
      selectedItemId: feed.itemId,
      sourceFeedId: feed.feedId,
      displayName: feed.displayName ?? feed.feedId,
      kind: "feedQuantity",
      domain: "continuous",
      quantityUnit: "kg/day",
      quantityBasis: "kgAsFedPerDay",
      lowerBound: bounds.lower,
      upperBound: bounds.upper,
      coefficientSelectedItemId: feed.itemId,
    };
  });

  const variableResult: DecisionVariableGenerationSuccess = {
    ok: true,
    quantityBasis: "kgAsFedPerDay",
    variables,
    diagnostics: [],
    blocking: [],
    warnings: [],
    metadata: {
      generatorVersion: "1.0",
      quantityBasis: "kgAsFedPerDay",
      variableCount: variables.length,
      unboundedUpperCount: variables.filter(
        (variable) => variable.upperBound === null,
      ).length,
    },
  };

  return { normalized, coefficients, variables: variableResult };
}

// -----------------------------------------------------------------------------
// Real pipeline input
// -----------------------------------------------------------------------------

export function buildRealInput(
  request: FormulationRequest = real500Request(),
): NutrientConstraintGenerationInput {
  const normalizedResult = normalizeFormulationRequest(request);
  if (!normalizedResult.ok) {
    throw new Error(
      `normalization failed: ${normalizedResult.diagnostics
        .map((entry) => entry.code)
        .join(", ")}`,
    );
  }
  const coefficients = generateNutrientCoefficients(
    normalizedResult.normalized,
  );
  if (!coefficients.ok) {
    throw new Error(
      `coefficient generation failed: ${coefficients.diagnostics
        .map((entry) => entry.code)
        .join(", ")}`,
    );
  }
  const variables = generateDecisionVariables(coefficients);
  if (!variables.ok) {
    throw new Error(
      `variable generation failed: ${variables.diagnostics
        .map((entry) => entry.code)
        .join(", ")}`,
    );
  }
  return {
    normalized: normalizedResult.normalized,
    coefficients,
    variables,
  };
}

// -----------------------------------------------------------------------------
// Test-only linear evaluation (no production solver)
// -----------------------------------------------------------------------------

export function evaluateTerms(
  constraint: NutrientConstraint,
  quantities: ReadonlyArray<number>,
): number {
  if (quantities.length !== constraint.terms.length) {
    throw new Error(
      `expected ${constraint.terms.length} quantities, received ${quantities.length}`,
    );
  }
  let total = 0;
  for (let index = 0; index < constraint.terms.length; index += 1) {
    const quantity = quantities[index];
    const term = constraint.terms[index];
    if (quantity === undefined || term === undefined) {
      throw new Error("missing term or quantity during evaluation");
    }
    total += term.coefficient * quantity;
  }
  return total;
}

export function satisfiesBounds(
  constraint: NutrientConstraint,
  expressionValue: number,
): boolean {
  const { lower, upper, lowerInclusive, upperInclusive } = constraint.bounds;
  const lowerOk =
    lower === null
      ? true
      : lowerInclusive
        ? expressionValue >= lower
        : expressionValue > lower;
  const upperOk =
    upper === null
      ? true
      : upperInclusive
        ? expressionValue <= upper
        : expressionValue < upper;
  return lowerOk && upperOk;
}

// -----------------------------------------------------------------------------
// Requirement overrides
// -----------------------------------------------------------------------------

export function withRequirements(
  input: NutrientConstraintGenerationInput,
  cpRequirement: Requirement<number>,
  deRequirement: Requirement<number>,
): NutrientConstraintGenerationInput {
  return {
    ...input,
    normalized: {
      ...input.normalized,
      cpRequirement,
      deRequirement,
    },
  };
}
