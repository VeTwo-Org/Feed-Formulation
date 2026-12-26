//==========================================================================================//
//  Formulation Domain — Phase 14 Solution Mapping                                      //
//  Stable variable/selection/feed identity checks. No calculation and no solver.        //
//==========================================================================================//

import type { DecisionVariable } from "../decisionVariables";
import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import type { FormulationModel } from "../model/types";
import type { NormalizedFormulationInput } from "../types";
import type { FormulationRequest } from "../requestAssembly";
import type { SolverResult } from "../solver/types";
import { collectDiagnostics } from "../validation/diagnostics";

export interface DryMatterLike {
  readonly status?: "present" | "missing" | "invalid" | "ambiguous";
  readonly value?: number;
  readonly unit?: string;
  readonly basis?: "asFed" | "DM";
  readonly source?: string;
}

export interface FeedMetadata {
  readonly feedId: string;
  readonly displayName?: string;
  readonly dryMatter?: DryMatterLike;
}

export interface MappedVariable {
  readonly variable: DecisionVariable;
  readonly value: number;
  readonly feed: FeedMetadata;
}

export interface MappingResult {
  readonly ok: boolean;
  readonly variables: readonly MappedVariable[] | null;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
}

interface ModelVariableIndex {
  readonly byId: Map<string, DecisionVariable>;
  readonly bySelectedItemId: Map<string, DecisionVariable>;
}

interface RequestIndex {
  readonly byItemId: Map<string, FormulationRequest["selectedFeeds"][number]>;
}

interface NormalizedIndex {
  readonly byItemId: Map<string, NormalizedFormulationInput["feeds"][number]>;
  readonly cpByItemId: Map<string, number>;
  readonly deByItemId: Map<string, number>;
  readonly dfiLower: number;
  readonly dfiUpper: number;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function invalid(
  message: string,
  context: {
    readonly fieldPath?: string;
    readonly variableId?: string;
    readonly selectedItemId?: string;
    readonly constraintId?: string;
    readonly feedId?: string;
    readonly expected?: unknown;
    readonly actual?: unknown;
  } = {},
): FormulationErrorEntry {
  return fatalError("INVALID_MODEL_INPUT", message, {
    fieldPath: context.fieldPath,
    ...(context.variableId !== undefined
      ? { variableId: context.variableId }
      : {}),
    ...(context.constraintId !== undefined
      ? { constraintId: context.constraintId }
      : {}),
    ...(context.feedId !== undefined ? { feedId: context.feedId } : {}),
    source: {
      field: context.fieldPath,
      value: context.actual,
      dataset: "phase-14-reconstruction",
    },
  });
}

function indexModelVariables(
  model: FormulationModel,
): ModelVariableIndex | null {
  const byId = new Map<string, DecisionVariable>();
  const bySelectedItemId = new Map<string, DecisionVariable>();
  const diagnostics: FormulationErrorEntry[] = [];

  for (const variable of model.variables) {
    if (!isNonEmptyString(variable.variableId)) {
      diagnostics.push(
        invalid("Model variable id must be a non-empty string.", {
          fieldPath: "variables[].variableId",
        }),
      );
      continue;
    }
    if (byId.has(variable.variableId)) {
      diagnostics.push(
        invalid(`Duplicate model variable id "${variable.variableId}".`, {
          variableId: variable.variableId,
          fieldPath: "variables[].variableId",
          expected: "unique",
          actual: variable.variableId,
        }),
      );
      continue;
    }
    byId.set(variable.variableId, variable);

    if (!isNonEmptyString(variable.selectedItemId)) {
      diagnostics.push(
        invalid("Model variable selectedItemId must be a non-empty string.", {
          variableId: variable.variableId,
          fieldPath: "variables[].selectedItemId",
        }),
      );
      continue;
    }
    if (bySelectedItemId.has(variable.selectedItemId)) {
      diagnostics.push(
        invalid(
          `Duplicate model selectedItemId "${variable.selectedItemId}".`,
          {
            variableId: variable.variableId,
            fieldPath: "variables[].selectedItemId",
            expected: "unique",
            actual: variable.selectedItemId,
          },
        ),
      );
      continue;
    }
    bySelectedItemId.set(variable.selectedItemId, variable);
  }

  return diagnostics.length === 0 ? { byId, bySelectedItemId } : null;
}

function indexRequest(request: FormulationRequest): RequestIndex | null {
  const byItemId = new Map<
    string,
    FormulationRequest["selectedFeeds"][number]
  >();
  for (const selected of request.selectedFeeds) {
    if (!isNonEmptyString(selected.itemId)) return null;
    if (byItemId.has(selected.itemId)) return null;
    byItemId.set(selected.itemId, selected);
  }
  return { byItemId };
}

function indexNormalized(
  normalized: NormalizedFormulationInput,
): NormalizedIndex | null {
  const byItemId = new Map<
    string,
    NormalizedFormulationInput["feeds"][number]
  >();
  const cpByItemId = new Map<string, number>();
  const deByItemId = new Map<string, number>();

  for (const feed of normalized.feeds) {
    if (!isNonEmptyString(feed.itemId)) return null;
    if (byItemId.has(feed.itemId)) return null;
    byItemId.set(feed.itemId, feed);
  }
  for (const coefficient of normalized.cpCoefficients) {
    if (cpByItemId.has(coefficient.itemId)) return null;
    cpByItemId.set(coefficient.itemId, coefficient.value);
  }
  for (const coefficient of normalized.deCoefficients) {
    if (deByItemId.has(coefficient.itemId)) return null;
    deByItemId.set(coefficient.itemId, coefficient.value);
  }

  return {
    byItemId,
    cpByItemId,
    deByItemId,
    dfiLower: normalized.dfiLower.value,
    dfiUpper: normalized.dfiUpper.value,
  };
}

function metadataFor(
  variable: DecisionVariable,
  requestIndex: RequestIndex | null,
  normalizedIndex: NormalizedIndex | null,
  diagnostics: FormulationErrorEntry[],
): FeedMetadata | null {
  const requestSelected =
    requestIndex?.byItemId.get(variable.selectedItemId) ?? null;
  const normalizedSelected =
    normalizedIndex?.byItemId.get(variable.selectedItemId) ?? null;

  if (requestSelected === null && normalizedSelected === null) {
    if (requestIndex === null && normalizedIndex === null) {
      return {
        feedId: variable.sourceFeedId,
        displayName: variable.displayName,
        dryMatter: undefined,
      };
    }
    diagnostics.push(
      invalid(
        `No request/normalized feed metadata for item "${variable.selectedItemId}".`,
        {
          variableId: variable.variableId,
          fieldPath: `variables[${variable.variableId}]`,
          expected: "request or normalized feed metadata",
          actual: null,
        },
      ),
    );
    return null;
  }

  let feedId = "";
  let displayName: string | undefined;
  let dryMatter: DryMatterLike | undefined;

  if (requestSelected !== null) {
    const feed = requestSelected.feed;
    feedId = feed.identity.feedId;
    displayName = feed.identity.displayName;
    dryMatter = feed.dryMatter
      ? {
          status: feed.dryMatter.status,
          value: feed.dryMatter.value,
          unit: feed.dryMatter.unit,
          basis: feed.dryMatter.basis,
          source: feed.dryMatter.source,
        }
      : undefined;
  }

  if (normalizedSelected !== null) {
    const normalizedFeedId = normalizedSelected.feedId;
    if (requestSelected !== null && feedId !== normalizedFeedId) {
      diagnostics.push(
        invalid(
          `Request and normalized feed ids differ for item "${variable.selectedItemId}".`,
          {
            variableId: variable.variableId,
            selectedItemId: variable.selectedItemId,
            fieldPath: "selectedFeeds/feeds",
            expected: normalizedFeedId,
            actual: feedId,
          },
        ),
      );
      return null;
    }
    feedId = normalizedFeedId;
    displayName = displayName ?? normalizedSelected.displayName;
  }

  if (!isNonEmptyString(feedId)) {
    diagnostics.push(
      invalid("Selected feed has no non-empty feedId.", {
        variableId: variable.variableId,
        expected: "non-empty feedId",
        actual: feedId,
      }),
    );
    return null;
  }

  if (variable.sourceFeedId !== feedId) {
    diagnostics.push(
      invalid(
        `Model variable "${variable.variableId}" sourceFeedId "${variable.sourceFeedId}" does not match feed "${feedId}".`,
        {
          variableId: variable.variableId,
          feedId,
          fieldPath: `variables[${variable.variableId}].sourceFeedId`,
          expected: feedId,
          actual: variable.sourceFeedId,
        },
      ),
    );
    return null;
  }

  return { feedId, displayName, dryMatter };
}

function nutrientCoefficientMap(
  model: FormulationModel,
  nutrient: "cp" | "de",
): Map<string, number> | null {
  const constraint = model.constraints.find(
    (candidate) =>
      candidate.kind === "nutrient" && candidate.nutrient === nutrient,
  );
  if (constraint === undefined) return null;
  const map = new Map<string, number>();
  for (const term of constraint.terms) {
    if (map.has(term.variableId)) return null;
    map.set(term.variableId, term.coefficient);
  }
  return map;
}

function crossCheckNormalized(
  model: FormulationModel,
  normalizedIndex: NormalizedIndex,
  diagnostics: FormulationErrorEntry[],
): void {
  if (model.variables.length !== normalizedIndex.byItemId.size) {
    diagnostics.push(
      invalid(
        `Model has ${model.variables.length} variables but normalized input has ${normalizedIndex.byItemId.size} feeds.`,
        {
          fieldPath: "model.variables",
          expected: normalizedIndex.byItemId.size,
          actual: model.variables.length,
        },
      ),
    );
  }

  const cp = nutrientCoefficientMap(model, "cp");
  const de = nutrientCoefficientMap(model, "de");
  if (cp === null || de === null) {
    diagnostics.push(
      invalid("Model is missing a dense CP or DE nutrient constraint.", {
        fieldPath: "model.constraints",
      }),
    );
    return;
  }

  for (const variable of model.variables) {
    const expectedCp = normalizedIndex.cpByItemId.get(variable.selectedItemId);
    const expectedDe = normalizedIndex.deByItemId.get(variable.selectedItemId);
    if (expectedCp === undefined || expectedDe === undefined) {
      diagnostics.push(
        invalid(
          `Normalized coefficients are missing for item "${variable.selectedItemId}".`,
          {
            variableId: variable.variableId,
            selectedItemId: variable.selectedItemId,
            expected: "CP and DE coefficients",
            actual: null,
          },
        ),
      );
      continue;
    }
    if (cp.get(variable.variableId) !== expectedCp) {
      diagnostics.push(
        invalid(
          `CP coefficient for "${variable.variableId}" does not match the normalized pipeline.`,
          {
            variableId: variable.variableId,
            fieldPath: "constraints[cp-daily-total].terms",
            expected: expectedCp,
            actual: cp.get(variable.variableId),
          },
        ),
      );
    }
    if (de.get(variable.variableId) !== expectedDe) {
      diagnostics.push(
        invalid(
          `DE coefficient for "${variable.variableId}" does not match the normalized pipeline.`,
          {
            variableId: variable.variableId,
            fieldPath: "constraints[de-daily-total].terms",
            expected: expectedDe,
            actual: de.get(variable.variableId),
          },
        ),
      );
    }
  }

  const dfi = model.constraints.find(
    (candidate) => candidate.kind === "daily-feed-intake",
  );
  if (dfi === undefined) {
    diagnostics.push(
      invalid("Model is missing the DFI constraint.", {
        fieldPath: "model.constraints",
      }),
    );
    return;
  }
  if (dfi.lowerBound !== normalizedIndex.dfiLower) {
    diagnostics.push(
      invalid("DFI lower bound does not match the normalized pipeline.", {
        constraintId: "dfi-total",
        fieldPath: "constraints[0].lowerBound",
        expected: normalizedIndex.dfiLower,
        actual: dfi.lowerBound,
      }),
    );
  }
  if (dfi.upperBound !== normalizedIndex.dfiUpper) {
    diagnostics.push(
      invalid("DFI upper bound does not match the normalized pipeline.", {
        constraintId: "dfi-total",
        fieldPath: "constraints[0].upperBound",
        expected: normalizedIndex.dfiUpper,
        actual: dfi.upperBound,
      }),
    );
  }
}

export function mapSolution(
  result: SolverResult,
  context: {
    readonly model: FormulationModel;
    readonly request?: FormulationRequest;
    readonly normalized?: NormalizedFormulationInput;
  },
): MappingResult {
  const diagnostics: FormulationErrorEntry[] = [];
  const warnings: FormulationErrorEntry[] = [];
  const modelIndex = indexModelVariables(context.model);
  if (modelIndex === null) {
    return {
      ok: false,
      variables: null,
      diagnostics: collectDiagnostics(diagnostics),
      warnings,
    };
  }

  const requestIndex =
    context.request !== undefined ? indexRequest(context.request) : null;
  if (context.request !== undefined && requestIndex === null) {
    diagnostics.push(
      invalid("Request selected feeds contain duplicate/invalid item ids.", {
        fieldPath: "selectedFeeds",
      }),
    );
  }

  const normalizedIndex =
    context.normalized !== undefined
      ? indexNormalized(context.normalized)
      : null;
  if (context.normalized !== undefined && normalizedIndex === null) {
    diagnostics.push(
      invalid(
        "Normalized input contains duplicate/invalid feed or coefficient entries.",
        {
          fieldPath: "normalized",
        },
      ),
    );
  }

  if (context.request !== undefined) {
    if (
      context.model.variables.length !== context.request.selectedFeeds.length
    ) {
      diagnostics.push(
        invalid(
          `Model has ${context.model.variables.length} variables but request has ${context.request.selectedFeeds.length} selected feeds.`,
          {
            fieldPath: "model.variables",
            expected: context.request.selectedFeeds.length,
            actual: context.model.variables.length,
          },
        ),
      );
    }
    for (const selected of context.request.selectedFeeds) {
      if (!modelIndex.bySelectedItemId.has(selected.itemId)) {
        diagnostics.push(
          invalid(
            `Request selected feed "${selected.itemId}" has no corresponding model variable.`,
            {
              selectedItemId: selected.itemId,
              feedId: selected.feed.identity.feedId,
              fieldPath: "selectedFeeds",
              expected: "model variable",
              actual: null,
            },
          ),
        );
      }
    }
  }

  if (normalizedIndex !== null) {
    if (context.model.variables.length !== normalizedIndex.byItemId.size) {
      diagnostics.push(
        invalid(
          `Model has ${context.model.variables.length} variables but normalized input has ${normalizedIndex.byItemId.size} feeds.`,
          {
            fieldPath: "model.variables",
            expected: normalizedIndex.byItemId.size,
            actual: context.model.variables.length,
          },
        ),
      );
    }
    crossCheckNormalized(context.model, normalizedIndex, diagnostics);
  }

  if (diagnostics.length > 0) {
    return {
      ok: false,
      variables: null,
      diagnostics: collectDiagnostics(diagnostics),
      warnings,
    };
  }

  const accepted = result.accepted;
  if (accepted === null) {
    return {
      ok: false,
      variables: null,
      diagnostics: collectDiagnostics([
        fatalError(
          "RECONSTRUCTION_RESULT_UNAVAILABLE",
          "No accepted solver solution is available to reconstruct.",
        ),
      ]),
      warnings,
    };
  }

  const variables: MappedVariable[] = [];
  for (const variable of context.model.variables) {
    if (
      !Object.prototype.hasOwnProperty.call(
        accepted.variableValues,
        variable.variableId,
      )
    ) {
      diagnostics.push(
        invalid(
          `Accepted solution is missing variable "${variable.variableId}".`,
          {
            variableId: variable.variableId,
            fieldPath: "accepted.variableValues",
            expected: "value for every model variable",
            actual: null,
          },
        ),
      );
      continue;
    }
    const value = accepted.variableValues[variable.variableId];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      diagnostics.push(
        invalid(
          `Accepted solution value for "${variable.variableId}" is not finite.`,
          {
            variableId: variable.variableId,
            fieldPath: `accepted.variableValues.${variable.variableId}`,
            expected: "finite number",
            actual: value,
          },
        ),
      );
      continue;
    }

    const feed = metadataFor(
      variable,
      requestIndex,
      normalizedIndex,
      diagnostics,
    );
    if (feed === null) continue;

    if (
      variable.kind !== "feedQuantity" ||
      variable.domain !== "continuous" ||
      variable.quantityUnit !== "kg/day" ||
      variable.quantityBasis !== "kgAsFedPerDay" ||
      variable.coefficientSelectedItemId !== variable.selectedItemId
    ) {
      diagnostics.push(
        invalid(
          `Model variable "${variable.variableId}" is not a continuous kg/day as-fed feed quantity.`,
          {
            variableId: variable.variableId,
            fieldPath: `variables[${variable.variableId}]`,
            expected: {
              kind: "feedQuantity",
              domain: "continuous",
              quantityUnit: "kg/day",
              quantityBasis: "kgAsFedPerDay",
              coefficientSelectedItemId: variable.selectedItemId,
            },
            actual: {
              kind: variable.kind,
              domain: variable.domain,
              quantityUnit: variable.quantityUnit,
              quantityBasis: variable.quantityBasis,
              coefficientSelectedItemId: variable.coefficientSelectedItemId,
            },
          },
        ),
      );
      continue;
    }

    variables.push({ variable, value, feed });
  }

  for (const key of Object.keys(accepted.variableValues)) {
    if (!modelIndex.byId.has(key)) {
      diagnostics.push(
        invalid(`Accepted solution contains unknown variable "${key}".`, {
          variableId: key,
          fieldPath: `accepted.variableValues.${key}`,
          expected: "model variable id",
          actual: key,
        }),
      );
    }
  }

  return {
    ok: diagnostics.length === 0,
    variables: diagnostics.length === 0 ? variables : null,
    diagnostics: collectDiagnostics(diagnostics),
    warnings,
  };
}
