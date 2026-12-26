//==========================================================================================//
//  Formulation Domain — Phase 14 Quantity and Contribution Reconstruction               //
//  As-fed/DM conversions, model-derived CP/DE contributions, cost contributions, totals. //
//==========================================================================================//

import { Quantity } from "@vetwo/units";
import { BasisConverter } from "@vetwo/nutrition-units";

import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import type { FormulationModel } from "../model/types";
import type { Missing, Present } from "../types";
import type { DailyFeedIntakeConstraint } from "../dfiConstraint";
import type { NutrientConstraint } from "../nutrientConstraints";
import type { ReconstructedIngredient, ReconstructedTotals } from "./types";
import type { OutputBasis } from "./types";
import type { FeedMetadata, MappedVariable } from "./mapping";

export interface DryMatterResolution {
  readonly kind: "present" | "missing" | "invalid";
  readonly fraction?: number;
  readonly source?: string;
  readonly message?: string;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export function resolveDryMatter(feed: FeedMetadata): DryMatterResolution {
  const dm = feed.dryMatter;
  if (dm === undefined) {
    return { kind: "missing" };
  }
  if (dm.status === "missing" || dm.status === "ambiguous") {
    return { kind: "missing", source: dm.source };
  }
  if (dm.status === "invalid") {
    return {
      kind: "invalid",
      source: dm.source,
      message: "Feed dry-matter descriptor is invalid.",
    };
  }

  const value = dm.value;
  const unit = dm.unit;
  const basis = dm.basis;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return {
      kind: "invalid",
      source: dm.source,
      message: "Feed dry-matter value must be finite.",
    };
  }
  if (unit !== "%") {
    return {
      kind: "invalid",
      source: dm.source,
      message: `Feed dry-matter unit "${String(unit)}" is unsupported; expected "%".`,
    };
  }
  if (basis !== "asFed") {
    return {
      kind: "invalid",
      source: dm.source,
      message: `Feed dry-matter basis "${String(basis)}" is unsupported; expected "asFed".`,
    };
  }
  if (value <= 0 || value > 100) {
    return {
      kind: "invalid",
      source: dm.source,
      message: `Feed dry-matter value ${value} must be in 0..100 for "%".`,
    };
  }

  return { kind: "present", fraction: value / 100, source: dm.source };
}

function asFedToDm(quantity: number, fraction: number): number {
  return quantity * fraction;
}

function finiteOrNull(value: number): number | null {
  return Number.isFinite(value) ? value : null;
}

function buildCoefficientMaps(model: FormulationModel): {
  readonly cp: Map<string, number>;
  readonly de: Map<string, number>;
  readonly dfi: DailyFeedIntakeConstraint | null;
  readonly cost: Map<string, number> | null;
  readonly objectivePolicy: "feasibility" | "cost";
  readonly objectiveUnit: string;
} {
  const cp = new Map<string, number>();
  const de = new Map<string, number>();
  let dfi: DailyFeedIntakeConstraint | null = null;
  let cost: Map<string, number> | null = null;

  for (const constraint of model.constraints) {
    if (constraint.kind === "daily-feed-intake") {
      dfi = constraint;
      continue;
    }
    if (constraint.nutrient === "cp") {
      for (const term of constraint.terms)
        cp.set(term.variableId, term.coefficient);
      continue;
    }
    if (constraint.nutrient === "de") {
      for (const term of constraint.terms)
        de.set(term.variableId, term.coefficient);
    }
  }

  if (model.objective.policy === "cost") {
    cost = new Map<string, number>();
    for (const term of model.objective.terms) {
      if (cost.has(term.variableId)) {
        cost = null;
        break;
      }
      cost.set(term.variableId, term.coefficient);
    }
  }

  return {
    cp,
    de,
    dfi,
    cost,
    objectivePolicy: model.objective.policy,
    objectiveUnit: model.objective.expressionUnit,
  };
}

export interface QuantityBuildInput {
  readonly model: FormulationModel;
  readonly mapped: readonly MappedVariable[];
  readonly outputBasis: OutputBasis;
}

export interface QuantityBuildResult {
  readonly ok: boolean;
  readonly ingredients: readonly ReconstructedIngredient[] | null;
  readonly totals: ReconstructedTotals | null;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
}

function error(
  code: Parameters<typeof fatalError>[0],
  message: string,
  context: {
    readonly variableId?: string;
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly expected?: unknown;
    readonly actual?: unknown;
  } = {},
): FormulationErrorEntry {
  return fatalError(code, message, {
    fieldPath: context.fieldPath,
    ...(context.variableId !== undefined
      ? { variableId: context.variableId }
      : {}),
    ...(context.feedId !== undefined ? { feedId: context.feedId } : {}),
    source: {
      field: context.fieldPath,
      value: context.actual,
      dataset: "phase-14-reconstruction",
    },
  });
}

export function buildQuantities(
  input: QuantityBuildInput,
): QuantityBuildResult {
  const { model, mapped, outputBasis } = input;
  const diagnostics: FormulationErrorEntry[] = [];
  const warnings: FormulationErrorEntry[] = [];
  const maps = buildCoefficientMaps(model);

  if (maps.dfi === null) {
    diagnostics.push(
      error("MISSING_DFI_CONSTRAINT", "Model is missing the DFI constraint.", {
        fieldPath: "model.constraints",
      }),
    );
  }
  if (maps.cp.size === 0) {
    diagnostics.push(
      error("MISSING_COEFFICIENT_SET", "Model is missing CP coefficients.", {
        fieldPath: "constraints[cp-daily-total].terms",
      }),
    );
  }
  if (maps.de.size === 0) {
    diagnostics.push(
      error("MISSING_COEFFICIENT_SET", "Model is missing DE coefficients.", {
        fieldPath: "constraints[de-daily-total].terms",
      }),
    );
  }
  if (model.objective.policy === "cost" && maps.cost === null) {
    diagnostics.push(
      error(
        "MISSING_OBJECTIVE_COEFFICIENT",
        "Cost objective has duplicate/missing terms.",
        {
          fieldPath: "objective.terms",
        },
      ),
    );
  }

  const ingredients: ReconstructedIngredient[] = [];
  let asFedTotal = 0;
  let dmTotal = 0;
  let dmAvailable = true;
  let cpTotal = 0;
  let deTotal = 0;
  let costTotal = 0;
  let costAvailable = true;

  for (const mappedVariable of mapped) {
    const { variable, value, feed } = mappedVariable;
    const asFedQuantity: Present<number> = { kind: "present", value };
    asFedTotal += value;

    const dm = resolveDryMatter(feed);
    let dmQuantity: Present<number> | Missing = { kind: "missing" };
    if (dm.kind === "invalid" || dm.kind === "missing") {
      // Missing/unusable DM is never defaulted or zero-filled. It is explicit
      // Missing for as-fed output and an inconclusive DM-output failure.
      dmAvailable = false;
    } else if (dm.kind === "present" && dm.fraction !== undefined) {
      const converted = asFedToDm(value, dm.fraction);
      if (!Number.isFinite(converted)) {
        diagnostics.push(
          error(
            "NON_FINITE_NUMERIC_VALUE",
            `DM quantity for "${variable.variableId}" is not finite.`,
            {
              variableId: variable.variableId,
              feedId: feed.feedId,
              fieldPath: "quantity.dmQuantity",
              expected: "finite number",
              actual: converted,
            },
          ),
        );
        dmAvailable = false;
      } else {
        dmQuantity = { kind: "present", value: converted };
        dmTotal += converted;
      }
    }

    const cpCoefficient = maps.cp.get(variable.variableId);
    const deCoefficient = maps.de.get(variable.variableId);
    if (cpCoefficient === undefined) {
      diagnostics.push(
        error(
          "MISSING_NUTRIENT_COEFFICIENT",
          `Missing CP coefficient for "${variable.variableId}".`,
          {
            variableId: variable.variableId,
            fieldPath: "constraints[cp-daily-total].terms",
            expected: "coefficient",
            actual: null,
          },
        ),
      );
    }
    if (deCoefficient === undefined) {
      diagnostics.push(
        error(
          "MISSING_NUTRIENT_COEFFICIENT",
          `Missing DE coefficient for "${variable.variableId}".`,
          {
            variableId: variable.variableId,
            fieldPath: "constraints[de-daily-total].terms",
            expected: "coefficient",
            actual: null,
          },
        ),
      );
    }
    const cpContribution =
      cpCoefficient === undefined ? 0 : cpCoefficient * value;
    const deContribution =
      deCoefficient === undefined ? 0 : deCoefficient * value;
    if (!Number.isFinite(cpContribution) || !Number.isFinite(deContribution)) {
      diagnostics.push(
        error(
          "NON_FINITE_NUMERIC_VALUE",
          `CP/DE contribution for "${variable.variableId}" is not finite.`,
          {
            variableId: variable.variableId,
            fieldPath: "contribution",
            expected: "finite numbers",
            actual: { cp: cpContribution, de: deContribution },
          },
        ),
      );
    }
    cpTotal += cpContribution;
    deTotal += deContribution;

    let costContribution: Present<number> | Missing = { kind: "missing" };
    if (model.objective.policy === "cost") {
      const costCoefficient = maps.cost?.get(variable.variableId);
      if (costCoefficient === undefined) {
        diagnostics.push(
          error(
            "MISSING_OBJECTIVE_COEFFICIENT",
            `Missing cost coefficient for "${variable.variableId}".`,
            {
              variableId: variable.variableId,
              fieldPath: "objective.terms",
              expected: "coefficient",
              actual: null,
            },
          ),
        );
        costAvailable = false;
      } else {
        costContribution = { kind: "present", value: costCoefficient * value };
        costTotal += costContribution.value;
      }
    }

    const quantity =
      outputBasis === "kgAsFedPerDay"
        ? value
        : dm.kind === "present" && dm.fraction !== undefined
          ? (dmQuantity as Present<number>).value
          : Number.NaN;

    if (
      outputBasis === "kgDMPerDay" &&
      (dm.kind !== "present" || dm.fraction === undefined)
    ) {
      diagnostics.push(
        error(
          "MISSING_DM_FOR_NORMALIZATION",
          `DM output requires dry matter for feed "${feed.feedId}".`,
          {
            variableId: variable.variableId,
            feedId: feed.feedId,
            fieldPath: `selectedFeeds[${variable.selectedItemId}].feed.dryMatter`,
            expected: "present usable DM",
            actual: dm.kind,
          },
        ),
      );
      dmAvailable = false;
    }

    if (!Number.isFinite(quantity)) {
      diagnostics.push(
        error(
          "NON_FINITE_NUMERIC_VALUE",
          `Output quantity for "${variable.variableId}" is not finite.`,
          {
            variableId: variable.variableId,
            feedId: feed.feedId,
            fieldPath: "quantity",
            expected: "finite number",
            actual: quantity,
          },
        ),
      );
    }

    ingredients.push({
      variableId: variable.variableId,
      selectedItemId: variable.selectedItemId,
      sourceFeedId: variable.sourceFeedId,
      feedId: feed.feedId,
      displayName: feed.displayName,
      quantity,
      quantityUnit: "kg/day",
      quantityBasis: outputBasis,
      asFedQuantity,
      dmQuantity,
      cpContribution,
      deContribution,
      costContribution,
      provenance: {
        variableId: variable.variableId,
        selectedItemId: variable.selectedItemId,
        sourceFeedId: variable.sourceFeedId,
        modelIndex: model.variables.findIndex(
          (candidate) => candidate.variableId === variable.variableId,
        ),
        solverValue: value,
        asFedQuantity,
        dmQuantity,
        dmSource: dm.kind === "present" ? dm.source : undefined,
        costContract:
          model.objective.policy === "cost"
            ? model.objective.provenance.approvalSource
            : undefined,
      },
    });
  }

  if (outputBasis === "kgDMPerDay" && !dmAvailable) {
    diagnostics.push(
      error(
        "MISSING_DM_FOR_NORMALIZATION",
        "DM output requires usable dry matter for every selected feed; missing or invalid DM is not defaulted.",
        { fieldPath: "totals.dmQuantity" },
      ),
    );
  }

  if (diagnostics.length > 0) {
    return {
      ok: false,
      ingredients: null,
      totals: null,
      diagnostics,
      warnings,
    };
  }

  const dfi = maps.dfi;
  if (dfi === null) {
    return {
      ok: false,
      ingredients: null,
      totals: null,
      diagnostics: [
        error(
          "MISSING_DFI_CONSTRAINT",
          "Model is missing the DFI constraint.",
          {
            fieldPath: "model.constraints",
          },
        ),
      ],
      warnings,
    };
  }

  const dfiActual = dfi.terms.reduce(
    (total, term) =>
      total +
      term.coefficient *
        (mapped.find((item) => item.variable.variableId === term.variableId)
          ?.value ?? 0),
    0,
  );
  if (!Number.isFinite(dfiActual)) {
    diagnostics.push(
      error("NON_FINITE_NUMERIC_VALUE", "Reconstructed DFI is not finite.", {
        fieldPath: "totals.dfi.actual",
        expected: "finite number",
        actual: dfiActual,
      }),
    );
    return {
      ok: false,
      ingredients: null,
      totals: null,
      diagnostics,
      warnings,
    };
  }

  const quantity: Present<number> = {
    kind: "present",
    value: outputBasis === "kgAsFedPerDay" ? asFedTotal : dmTotal,
  };
  if (!Number.isFinite(quantity.value)) {
    diagnostics.push(
      error(
        "NON_FINITE_NUMERIC_VALUE",
        "Reconstructed total quantity is not finite.",
        {
          fieldPath: "totals.quantity",
          expected: "finite number",
          actual: quantity.value,
        },
      ),
    );
    return {
      ok: false,
      ingredients: null,
      totals: null,
      diagnostics,
      warnings,
    };
  }

  const asFedQuantity: Present<number> = { kind: "present", value: asFedTotal };
  const dmQuantity: Present<number> | Missing = dmAvailable
    ? { kind: "present", value: dmTotal }
    : { kind: "missing" };
  const cp: Present<number> = { kind: "present", value: cpTotal };
  const de: Present<number> = { kind: "present", value: deTotal };
  const cost: Present<number> | Missing =
    model.objective.policy === "cost"
      ? costAvailable
        ? { kind: "present", value: costTotal }
        : { kind: "missing" }
      : { kind: "missing" };

  const totals: ReconstructedTotals = {
    quantity,
    quantityUnit: "kg/day",
    quantityBasis: outputBasis,
    asFedQuantity,
    dmQuantity,
    cp,
    de,
    dfi: {
      lower: dfi.lowerBound,
      upper: dfi.upperBound,
      actual: dfiActual,
      unit: "kg/day",
      basis: "kgAsFedPerDay",
      residualLower: dfiActual - dfi.lowerBound,
      residualUpper: dfiActual - dfi.upperBound,
      verification: "notApplicable",
    },
    cost,
    ...(model.objective.policy === "cost"
      ? {
          costCurrency: model.objective.expressionUnit,
          costQuantityBasis: "kgAsFedPerDay",
        }
      : {}),
  };

  return { ok: true, ingredients, totals, diagnostics, warnings };
}
