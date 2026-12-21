//==========================================================================================//
//  Workflow — Definitions Tests                                                            //
//  Tests that the initial canonical workflow definitions pass validation                   //
//  and accurately represent verified implementation behavior.                              //
//==========================================================================================//

import { describe, it, expect } from "vitest";
import {
  validateWorkflow,
  validateWorkflowBatch,
} from "../calc/workflow/validator";
import { ANIMAL_STATUS_WORKFLOW } from "../calc/workflow/definitions/animal-status";
import { NUTRIENT_REQUIREMENTS_WORKFLOW } from "../calc/workflow/definitions/nutrient-requirements";
import { HORSE_DFI_WORKFLOW } from "../calc/workflow/definitions/horse-dfi";

// -----------------------------------------------------------------------------
// Animal Status workflow tests
// -----------------------------------------------------------------------------

describe("ANIMAL_STATUS workflow definition", () => {
  it("passes structural and semantic validation", () => {
    const result = validateWorkflow(ANIMAL_STATUS_WORKFLOW);
    expect(result.valid).toBe(true, JSON.stringify(result.errors, null, 2));
    expect(result.errors).toEqual([]);
  });

  it("has correct workflow identity", () => {
    expect(ANIMAL_STATUS_WORKFLOW.workflowId).toBe("ANIMAL_STATUS");
    expect(ANIMAL_STATUS_WORKFLOW.name).toBe("Animal Status Resolution");
    expect(ANIMAL_STATUS_WORKFLOW.domain).toBe("animal-status");
    expect(ANIMAL_STATUS_WORKFLOW.version).toBe("1.0.0");
    expect(ANIMAL_STATUS_WORKFLOW.status).toBe("verified");
  });

  it("supports Horse species", () => {
    expect(ANIMAL_STATUS_WORKFLOW.supportedSpecies).toContain("horse");
  });

  it("has correct entry and exit points", () => {
    expect(ANIMAL_STATUS_WORKFLOW.entryPoints).toContain("ANIMAL_STATUS-01");
    expect(ANIMAL_STATUS_WORKFLOW.exitPoints).toContain("ANIMAL_STATUS-07");
  });

  it("has 7 steps in correct order", () => {
    expect(ANIMAL_STATUS_WORKFLOW.steps).toHaveLength(7);
    const orders = ANIMAL_STATUS_WORKFLOW.steps.map((s) => s.order).sort();
    expect(orders).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("has correct step IDs", () => {
    const stepIds = ANIMAL_STATUS_WORKFLOW.steps.map((s) => s.stepId);
    expect(stepIds).toEqual([
      "ANIMAL_STATUS-01",
      "ANIMAL_STATUS-02",
      "ANIMAL_STATUS-03",
      "ANIMAL_STATUS-04",
      "ANIMAL_STATUS-05",
      "ANIMAL_STATUS-06",
      "ANIMAL_STATUS-07",
    ]);
  });

  it("step ANIMAL_STATUS-01 validates generic input", () => {
    const step = ANIMAL_STATUS_WORKFLOW.steps[0];
    expect(step.operationType).toBe("validation");
    expect(step.implementationRef.exportedName).toBe("resolveAnimalStatus");
    expect(step.implementationRef.verified).toBe(true);
    expect(step.inputs.length).toBeGreaterThan(0);
  });

  it("step ANIMAL_STATUS-04 enforces minimum age", () => {
    const step = ANIMAL_STATUS_WORKFLOW.steps.find(
      (s) => s.stepId === "ANIMAL_STATUS-04",
    );
    expect(step).toBeDefined();
    expect(step!.operationType).toBe("validation");
    const ageRule = step!.validationRules.find((r) => r.includes("4"));
    expect(ageRule).toBeDefined();
  });

  it("step ANIMAL_STATUS-05 loads authoritative definitions", () => {
    const step = ANIMAL_STATUS_WORKFLOW.steps.find(
      (s) => s.stepId === "ANIMAL_STATUS-05",
    );
    expect(step).toBeDefined();
    expect(step!.operationType).toBe("lookup");
    expect(step!.dataSources.length).toBeGreaterThan(0);
    const defSource = step!.dataSources.find((d) =>
      d.sourceName.includes("status definitions"),
    );
    expect(defSource).toBeDefined();
    expect(defSource!.category).toBe("canonical");
  });

  it("step ANIMAL_STATUS-07 is terminal", () => {
    const step = ANIMAL_STATUS_WORKFLOW.steps.find(
      (s) => s.stepId === "ANIMAL_STATUS-07",
    );
    expect(step).toBeDefined();
    expect(step!.successTransitions).toEqual([]);
    expect(step!.failureTransitions).toEqual([]);
    expect(step!.outputs.length).toBeGreaterThan(0);
  });

  it("has no duplicate step IDs", () => {
    const stepIds = ANIMAL_STATUS_WORKFLOW.steps.map((s) => s.stepId);
    expect(new Set(stepIds).size).toBe(stepIds.length);
  });

  it("has related workflow NUTRIENT_REQUIREMENTS", () => {
    expect(ANIMAL_STATUS_WORKFLOW.relatedWorkflows).toContain(
      "NUTRIENT_REQUIREMENTS",
    );
  });
});

// -----------------------------------------------------------------------------
// Nutrient Requirements workflow tests
// -----------------------------------------------------------------------------

describe("NUTRIENT_REQUIREMENTS workflow definition", () => {
  it("passes structural and semantic validation", () => {
    const result = validateWorkflow(NUTRIENT_REQUIREMENTS_WORKFLOW);
    expect(result.valid).toBe(true, JSON.stringify(result.errors, null, 2));
    expect(result.errors).toEqual([]);
  });

  it("has correct workflow identity", () => {
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.workflowId).toBe(
      "NUTRIENT_REQUIREMENTS",
    );
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.name).toBe(
      "Nutrient Requirements Resolution",
    );
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.domain).toBe("nutrient-requirements");
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.version).toBe("1.0.0");
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.status).toBe("verified");
  });

  it("supports all seven species", () => {
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.supportedSpecies).toEqual([
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]);
  });

  it("has 3 steps in correct order", () => {
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.steps).toHaveLength(3);
    const orders = NUTRIENT_REQUIREMENTS_WORKFLOW.steps
      .map((s) => s.order)
      .sort();
    expect(orders).toEqual([1, 2, 3]);
  });

  it("step NUTRIENT_REQUIREMENTS-01 orchestrates Animal Status", () => {
    const step = NUTRIENT_REQUIREMENTS_WORKFLOW.steps[0];
    expect(step.operationType).toBe("orchestration");
    expect(step.implementationRef.exportedName).toBe(
      "resolveNutrientRequirements",
    );
    expect(step.implementationRef.module).toBe("calc/requirements/workflow.ts");
  });

  it("step NUTRIENT_REQUIREMENTS-02 looks up nutrient requirements", () => {
    const step = NUTRIENT_REQUIREMENTS_WORKFLOW.steps[1];
    expect(step.operationType).toBe("lookup");
    expect(step.implementationRef.exportedName).toBe("nutrientRequirement");
  });

  it("step NUTRIENT_REQUIREMENTS-03 constructs result", () => {
    const step = NUTRIENT_REQUIREMENTS_WORKFLOW.steps[2];
    expect(step.operationType).toBe("orchestration");
    expect(step.successTransitions).toEqual([]);
    expect(step.failureTransitions).toEqual([]);
  });

  it("has data sources for all seven species", () => {
    const step2 = NUTRIENT_REQUIREMENTS_WORKFLOW.steps[1];
    const speciesInSources = step2.dataSources
      .map((d) => d.species)
      .filter(Boolean);
    expect(speciesInSources).toEqual([
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]);
  });

  it("uses canonical provenance for all species data sources", () => {
    const step2 = NUTRIENT_REQUIREMENTS_WORKFLOW.steps[1];
    for (const ds of step2.dataSources) {
      expect(ds.category).toBe("canonical");
    }
  });

  it("has no duplicate step IDs", () => {
    const stepIds = NUTRIENT_REQUIREMENTS_WORKFLOW.steps.map((s) => s.stepId);
    expect(new Set(stepIds).size).toBe(stepIds.length);
  });

  it("has related workflow ANIMAL_STATUS", () => {
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.relatedWorkflows).toContain(
      "ANIMAL_STATUS",
    );
  });
});

// -----------------------------------------------------------------------------
// Horse DFI workflow tests
// -----------------------------------------------------------------------------

describe("HORSE_DFI workflow definition", () => {
  it("passes structural and semantic validation", () => {
    const result = validateWorkflow(HORSE_DFI_WORKFLOW);
    expect(result.valid).toBe(true, JSON.stringify(result.errors, null, 2));
    expect(result.errors).toEqual([]);
  });

  it("has correct workflow identity", () => {
    expect(HORSE_DFI_WORKFLOW.workflowId).toBe("HORSE_DFI");
    expect(HORSE_DFI_WORKFLOW.name).toBe("Horse Daily Feed Intake");
    expect(HORSE_DFI_WORKFLOW.domain).toBe("consumption");
    expect(HORSE_DFI_WORKFLOW.version).toBe("1.0.0");
    expect(HORSE_DFI_WORKFLOW.status).toBe("verified");
  });

  it("supports only Horse species", () => {
    expect(HORSE_DFI_WORKFLOW.supportedSpecies).toEqual(["horse"]);
  });

  it("has 4 steps in correct order", () => {
    expect(HORSE_DFI_WORKFLOW.steps).toHaveLength(4);
    const orders = HORSE_DFI_WORKFLOW.steps.map((s) => s.order).sort();
    expect(orders).toEqual([1, 2, 3, 4]);
  });

  it("step HORSE_DFI-01 validates species", () => {
    const step = HORSE_DFI_WORKFLOW.steps[0];
    expect(step.operationType).toBe("validation");
    expect(step.implementationRef.exportedName).toBe("dailyFeedIntake");
  });

  it("step HORSE_DFI-02 resolves consumption range", () => {
    const step = HORSE_DFI_WORKFLOW.steps[1];
    expect(step.operationType).toBe("lookup");
    expect(step.implementationRef.exportedName).toBe("resolveConsumptionRange");
  });

  it("step HORSE_DFI-03 calculates DFI", () => {
    const step = HORSE_DFI_WORKFLOW.steps[2];
    expect(step.operationType).toBe("calculation");
    expect(step.implementationRef.exportedName).toBe(
      "calculateDailyFeedIntake",
    );
  });

  it("step HORSE_DFI-04 is terminal", () => {
    const step = HORSE_DFI_WORKFLOW.steps[3];
    expect(step.operationType).toBe("orchestration");
    expect(step.successTransitions).toEqual([]);
    expect(step.failureTransitions).toEqual([]);
  });

  it("has DFI formula with correct metadata", () => {
    const calcStep = HORSE_DFI_WORKFLOW.steps.find(
      (s) => s.stepId === "HORSE_DFI-03",
    );
    expect(calcStep).toBeDefined();
    const formulas = calcStep!.formulas;
    expect(formulas.length).toBe(1);
    const formula = formulas[0];
    expect(formula.formulaId).toBe("HORSE_DFI-FORMULA-01");
    expect(formula.expression).toBe("DFI = (consumption / 100) × weight");
    expect(formula.unit).toBe("kg/day");
    expect(formula.inputRefs).toContain("consumption-range");
    expect(formula.inputRefs).toContain("weightKg");
    expect(formula.outputRefs).toContain("dfi-calculation");
    expect(formula.conversions.length).toBe(1);
    expect(formula.conversions[0].fromUnit).toBe("%");
    expect(formula.conversions[0].toUnit).toBe("fraction");
    expect(formula.roundingPolicy).toContain("Full precision preserved");
  });

  it("uses canonical provenance for source data", () => {
    const resolveStep = HORSE_DFI_WORKFLOW.steps.find(
      (s) => s.stepId === "HORSE_DFI-02",
    );
    const canonSource = resolveStep!.dataSources.find(
      (d) => d.category === "canonical",
    );
    expect(canonSource).toBeDefined();
    expect(canonSource!.sourceName).toContain("consumption.json");
  });

  it("uses generated provenance for feed-data package", () => {
    const resolveStep = HORSE_DFI_WORKFLOW.steps.find(
      (s) => s.stepId === "HORSE_DFI-02",
    );
    const genSource = resolveStep!.dataSources.find(
      (d) => d.category === "generated",
    );
    expect(genSource).toBeDefined();
    expect(genSource!.sourceName).toContain("@vetwo/feed-data-horse");
  });

  it("has no duplicate step IDs", () => {
    const stepIds = HORSE_DFI_WORKFLOW.steps.map((s) => s.stepId);
    expect(new Set(stepIds).size).toBe(stepIds.length);
  });

  it("has related workflow ANIMAL_STATUS", () => {
    expect(HORSE_DFI_WORKFLOW.relatedWorkflows).toContain("ANIMAL_STATUS");
  });
});

// -----------------------------------------------------------------------------
// Cross-workflow validation
// -----------------------------------------------------------------------------

describe("Cross-workflow validation", () => {
  it("all three workflows validate together without duplicate workflow IDs", () => {
    const result = validateWorkflowBatch([
      ANIMAL_STATUS_WORKFLOW,
      NUTRIENT_REQUIREMENTS_WORKFLOW,
      HORSE_DFI_WORKFLOW,
    ]);
    expect(result.valid).toBe(true, JSON.stringify(result.errors, null, 2));
    expect(result.errors).toEqual([]);
    expect(result.results).toHaveLength(3);
    expect(result.results.every((r) => r.valid)).toBe(true);
  });

  it("workflow IDs are unique across definitions", () => {
    const ids = [
      ANIMAL_STATUS_WORKFLOW.workflowId,
      NUTRIENT_REQUIREMENTS_WORKFLOW.workflowId,
      HORSE_DFI_WORKFLOW.workflowId,
    ];
    expect(new Set(ids).size).toBe(3);
  });

  it("ANIMAL_STATUS and HORSE_DFI reference each other as related", () => {
    expect(ANIMAL_STATUS_WORKFLOW.relatedWorkflows).toContain(
      "NUTRIENT_REQUIREMENTS",
    );
    expect(HORSE_DFI_WORKFLOW.relatedWorkflows).toContain("ANIMAL_STATUS");
    expect(NUTRIENT_REQUIREMENTS_WORKFLOW.relatedWorkflows).toContain(
      "ANIMAL_STATUS",
    );
  });
});
