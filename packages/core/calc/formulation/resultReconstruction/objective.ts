//==========================================================================================//
//  Formulation Domain — Phase 14 Objective Reconstruction                               //
//  Feasibility/cost objective reconstruction and solver-reported comparison.             //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import type { FormulationModel } from "../model/types";
import type { ReconstructedObjective } from "./types";
import type { OutputBasis } from "./types";
import type { NumericalVerificationPolicy } from "./types";

export interface ObjectiveBuildInput {
  readonly model: FormulationModel;
  readonly values: Readonly<Record<string, number>>;
  readonly solverReportedValue: number | null;
  readonly outputBasis: OutputBasis;
  readonly policy: NumericalVerificationPolicy;
}

export interface ObjectiveBuildResult {
  readonly ok: boolean;
  readonly objective: ReconstructedObjective | null;
  readonly diagnostics: readonly FormulationErrorEntry[];
}

function finite(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function buildObjective(
  input: ObjectiveBuildInput,
): ObjectiveBuildResult {
  const { model, values, solverReportedValue, outputBasis, policy } = input;
  const diagnostics: FormulationErrorEntry[] = [];

  if (model.objective.policy === "feasibility") {
    if (!finite(solverReportedValue)) {
      diagnostics.push(
        fatalError(
          "NON_FINITE_NUMERIC_VALUE",
          "Feasibility solver-reported objective is not finite.",
          {
            fieldPath: "objective.solverReportedValue",
            actual: solverReportedValue,
          },
        ),
      );
      return { ok: false, objective: null, diagnostics };
    }
    const reconstructed = 0;
    const difference = reconstructed - solverReportedValue;
    const verified = Math.abs(difference) <= policy.objectiveTolerance;
    if (!verified) {
      diagnostics.push(
        fatalError(
          "RECONSTRUCTION_OBJECTIVE_MISMATCH",
          `Feasibility objective mismatch: reconstructed 0 vs solver-reported ${solverReportedValue}.`,
          {
            fieldPath: "objective.difference",
            expected: 0,
            actual: solverReportedValue,
          },
        ),
      );
      return { ok: false, objective: null, diagnostics };
    }
    return {
      ok: true,
      objective: {
        policy: "feasibility",
        direction: model.objective.direction,
        unit: model.objective.expressionUnit,
        solverReportedValue,
        reconstructedValue: reconstructed,
        difference,
        verification: "verified",
        approvalSource: model.objective.provenance.approvalSource,
      },
      diagnostics,
    };
  }

  let reconstructed = 0;
  for (const term of model.objective.terms) {
    const value = values[term.variableId];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      diagnostics.push(
        fatalError(
          "NON_FINITE_NUMERIC_VALUE",
          `Missing/non-finite objective value for "${term.variableId}".`,
          {
            variableId: term.variableId,
            fieldPath: `objective.terms[${term.variableId}]`,
            expected: "finite number",
            actual: value,
          },
        ),
      );
      continue;
    }
    reconstructed += term.coefficient * value;
  }

  if (diagnostics.length > 0) {
    return { ok: false, objective: null, diagnostics };
  }
  if (!finite(solverReportedValue)) {
    diagnostics.push(
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        "Cost solver-reported objective is not finite.",
        {
          fieldPath: "objective.solverReportedValue",
          actual: solverReportedValue,
        },
      ),
    );
    return { ok: false, objective: null, diagnostics };
  }
  if (!Number.isFinite(reconstructed)) {
    diagnostics.push(
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        "Reconstructed cost objective is not finite.",
        {
          fieldPath: "objective.reconstructedValue",
          expected: "finite number",
          actual: reconstructed,
        },
      ),
    );
    return { ok: false, objective: null, diagnostics };
  }

  const difference = reconstructed - solverReportedValue;
  const verified = Math.abs(difference) <= policy.objectiveTolerance;
  if (!verified) {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_OBJECTIVE_MISMATCH",
        `Cost objective mismatch: reconstructed ${reconstructed} vs solver-reported ${solverReportedValue}.`,
        {
          fieldPath: "objective.difference",
          expected: solverReportedValue,
          actual: reconstructed,
        },
      ),
    );
    return { ok: false, objective: null, diagnostics };
  }

  return {
    ok: true,
    objective: {
      policy: "cost",
      direction: model.objective.direction,
      unit: model.objective.expressionUnit,
      solverReportedValue,
      reconstructedValue: reconstructed,
      difference,
      verification: "verified",
      approvalSource: model.objective.provenance.approvalSource,
      costCurrency: model.objective.expressionUnit,
      costQuantityBasis: "kgAsFedPerDay",
    },
    diagnostics,
  };
}
