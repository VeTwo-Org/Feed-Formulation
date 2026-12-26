//==========================================================================================//
//  Formulation Domain — Phase 11 Objective Resolution                                     //
//  Fail-closed objective contract. No solver, no default objective, no invented prices.    //
//==========================================================================================//

import { fatalError, type FormulationErrorEntry } from "../errors";
import type { DecisionVariable } from "../decisionVariables";
import type {
  CostObjectiveContract,
  LinearObjective,
  LinearObjectiveTerm,
  ObjectiveInput,
} from "./types";

export type ObjectiveResolutionResult =
  | {
      readonly ok: true;
      readonly objective: LinearObjective;
      readonly diagnostics: readonly FormulationErrorEntry[];
    }
  | {
      readonly ok: false;
      readonly objective: null;
      readonly diagnostics: readonly FormulationErrorEntry[];
    };

function fail(entries: FormulationErrorEntry[]): ObjectiveResolutionResult {
  return { ok: false, objective: null, diagnostics: entries };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function resolveCostObjective(
  input: Extract<ObjectiveInput, { policy: "cost" }>,
  variables: ReadonlyArray<DecisionVariable>,
  entries: FormulationErrorEntry[],
): LinearObjective | null {
  const contract: CostObjectiveContract | undefined = input.contract;

  if (contract === undefined || contract === null) {
    entries.push(
      fatalError(
        "MISSING_COST_CONTRACT",
        "Cost objective requires an approved cost contract declaring currency, quantity basis, direction, and a price term for every selected variable.",
        { fieldPath: "objective.contract" },
      ),
    );
    return null;
  }

  if (!isNonEmptyString(input.approvalSource)) {
    entries.push(
      fatalError(
        "MISSING_OBJECTIVE_POLICY",
        "Cost objective requires a non-empty approval source.",
        { fieldPath: "objective.approvalSource" },
      ),
    );
    return null;
  }

  if (contract.direction !== "minimize" && contract.direction !== "maximize") {
    entries.push(
      fatalError(
        "UNSUPPORTED_OBJECTIVE_DIRECTION",
        `Unsupported objective direction ${JSON.stringify(contract.direction)}; expected "minimize" or "maximize".`,
        {
          fieldPath: "objective.contract.direction",
          source: { value: contract.direction },
        },
      ),
    );
    return null;
  }

  if (!isNonEmptyString(contract.currency)) {
    entries.push(
      fatalError(
        "INCOMPATIBLE_OBJECTIVE_CURRENCY",
        "Cost objective contract must declare a non-empty currency.",
        { fieldPath: "objective.contract.currency" },
      ),
    );
    return null;
  }

  if (contract.quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      fatalError(
        "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
        `Cost objective quantity basis must be "kgAsFedPerDay", received ${JSON.stringify(contract.quantityBasis)}.`,
        {
          fieldPath: "objective.contract.quantityBasis",
          source: { value: contract.quantityBasis },
        },
      ),
    );
    return null;
  }

  if (!Array.isArray(contract.terms) || contract.terms.length === 0) {
    entries.push(
      fatalError(
        "MISSING_OBJECTIVE_COEFFICIENT",
        "Cost objective contract must include at least one priced term.",
        { fieldPath: "objective.contract.terms" },
      ),
    );
    return null;
  }

  const variablesById = new Map(
    variables.map((variable) => [variable.variableId, variable]),
  );
  const seenVariableIds = new Set<string>();
  const suppliedTerms: LinearObjectiveTerm[] = [];

  for (let index = 0; index < contract.terms.length; index += 1) {
    const term = contract.terms[index]!;
    const path = `objective.contract.terms[${index}]`;

    if (term === null || typeof term !== "object") {
      entries.push(
        fatalError(
          "MISSING_OBJECTIVE_COEFFICIENT",
          `Objective term at index ${index} is missing or invalid.`,
          { fieldPath: path },
        ),
      );
      return null;
    }

    if (!isNonEmptyString(term.variableId)) {
      entries.push(
        fatalError(
          "MISSING_OBJECTIVE_COEFFICIENT",
          `Objective term at index ${index} is missing a variable id.`,
          { fieldPath: `${path}.variableId` },
        ),
      );
      return null;
    }

    const variable = variablesById.get(term.variableId);
    if (variable === undefined) {
      entries.push(
        fatalError(
          "UNKNOWN_MODEL_VARIABLE",
          `Objective term references unknown variable "${term.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: term.variableId },
          },
        ),
      );
      return null;
    }

    if (seenVariableIds.has(term.variableId)) {
      entries.push(
        fatalError(
          "DUPLICATE_MODEL_ID",
          `Duplicate objective term for variable "${term.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: term.variableId },
          },
        ),
      );
      return null;
    }
    seenVariableIds.add(term.variableId);

    if (
      typeof term.coefficient !== "number" ||
      !Number.isFinite(term.coefficient)
    ) {
      entries.push(
        fatalError(
          "NON_FINITE_OBJECTIVE_COEFFICIENT",
          `Objective coefficient for "${term.variableId}" must be a finite number; received ${JSON.stringify(term.coefficient)}.`,
          {
            fieldPath: `${path}.coefficient`,
            source: { value: term.coefficient },
          },
        ),
      );
      return null;
    }

    if (term.currency !== contract.currency) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_OBJECTIVE_CURRENCY",
          `Objective term currency "${term.currency}" does not match contract currency "${contract.currency}" for variable "${term.variableId}".`,
          { fieldPath: `${path}.currency`, source: { value: term.currency } },
        ),
      );
      return null;
    }

    if (term.quantityBasis !== "kgAsFedPerDay") {
      entries.push(
        fatalError(
          "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
          `Objective term quantity basis must be "kgAsFedPerDay", received ${JSON.stringify(term.quantityBasis)} for variable "${term.variableId}".`,
          {
            fieldPath: `${path}.quantityBasis`,
            source: { value: term.quantityBasis },
          },
        ),
      );
      return null;
    }

    suppliedTerms.push({
      variableId: term.variableId,
      coefficient: term.coefficient,
      unit: contract.currency,
      provenance: input.approvalSource,
    });
  }

  const missing = variables.filter(
    (variable) => !seenVariableIds.has(variable.variableId),
  );
  if (missing.length > 0) {
    entries.push(
      fatalError(
        "MISSING_OBJECTIVE_COEFFICIENT",
        `Cost objective is missing a price term for selected variable "${missing[0]!.variableId}".`,
        {
          fieldPath: "objective.contract.terms",
          source: { value: missing[0]!.variableId },
        },
      ),
    );
    return null;
  }

  const orderedTerms: LinearObjectiveTerm[] = variables.map((variable) => {
    const term = suppliedTerms.find(
      (candidate) => candidate.variableId === variable.variableId,
    );
    if (term === undefined) {
      // Unreachable: every variable has exactly one validated term.
      throw new Error(
        `missing validated objective term for "${variable.variableId}"`,
      );
    }
    return term;
  });

  return {
    policy: "cost",
    direction: contract.direction,
    terms: orderedTerms,
    expressionUnit: contract.currency,
    provenance: {
      policy: "cost",
      approvalSource: input.approvalSource,
    },
  };
}

export function resolveObjective(
  input: ObjectiveInput,
  variables: ReadonlyArray<DecisionVariable>,
): ObjectiveResolutionResult {
  const entries: FormulationErrorEntry[] = [];
  const policyValue = (input as { policy?: unknown } | undefined | null)
    ?.policy;

  if (input === undefined || input === null) {
    entries.push(
      fatalError(
        "MISSING_OBJECTIVE_POLICY",
        "Model assembly requires an explicit objective policy.",
        { fieldPath: "objective" },
      ),
    );
    return fail(entries);
  }

  switch (input.policy) {
    case "feasibility": {
      if (input.approved !== true || !isNonEmptyString(input.approvalSource)) {
        entries.push(
          fatalError(
            "MISSING_OBJECTIVE_POLICY",
            "Explicit feasibility-only objective requires approved: true and a non-empty approval source.",
            { fieldPath: "objective.approvalSource" },
          ),
        );
        return fail(entries);
      }

      return {
        ok: true,
        objective: {
          policy: "feasibility",
          direction: "minimize",
          terms: [],
          expressionUnit: "none",
          provenance: {
            policy: "feasibility",
            approvalSource: input.approvalSource,
          },
        },
        diagnostics: [],
      };
    }

    case "cost": {
      const objective = resolveCostObjective(input, variables, entries);
      if (objective === null) return fail(entries);
      return { ok: true, objective, diagnostics: [] };
    }

    case "undecided":
      entries.push(
        fatalError(
          "OBJECTIVE_POLICY_UNRESOLVED",
          "The objective policy is undecided; no model objective may be assumed.",
          { fieldPath: "objective.policy" },
        ),
      );
      return fail(entries);

    default: {
      entries.push(
        fatalError(
          "UNSUPPORTED_OBJECTIVE_TYPE",
          `Unsupported objective policy ${JSON.stringify(policyValue)}.`,
          { fieldPath: "objective.policy" },
        ),
      );
      return fail(entries);
    }
  }
}
