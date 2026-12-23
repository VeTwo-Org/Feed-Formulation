//==========================================================================================//
//  @vetwo/feed-workflow-learning — Extraction Regression Tests                             //
//  Verifies that workflow definitions, validation, educational metadata, and publishing    //
//  model behave identically after extraction from @vetwo/feed-core.                        //
//==========================================================================================//

import { describe, it, expect } from "vitest";
import {
  validateWorkflow,
  validateWorkflowBatch,
  type ValidationErrorCode,
} from "../src/validation/validator";
import {
  ANIMAL_STATUS_WORKFLOW,
  HORSE_DFI_WORKFLOW,
  NUTRIENT_REQUIREMENTS_WORKFLOW,
} from "../src/definitions";
import {
  getEducationalWorkflow,
  listEducationalWorkflows,
  hasEducationalWorkflow,
  ANIMAL_STATUS_EDUCATIONAL,
  HORSE_DFI_EDUCATIONAL,
  NUTRIENT_REQUIREMENTS_EDUCATIONAL,
} from "../src/educational";
import {
  buildPublishingModel,
  validatePublishingModel,
  listPublishableWorkflows,
} from "../src/publishing";
import type { WorkflowId } from "../src/schema";

// -----------------------------------------------------------------------------
// Workflow count & identity
// -----------------------------------------------------------------------------

describe("Workflow definitions — extraction preserved", () => {
  const allWorkflows = [
    ANIMAL_STATUS_WORKFLOW,
    HORSE_DFI_WORKFLOW,
    NUTRIENT_REQUIREMENTS_WORKFLOW,
  ];

  it("has exactly 3 canonical workflow definitions", () => {
    expect(allWorkflows).toHaveLength(3);
  });

  it("has stable workflow IDs", () => {
    expect(allWorkflows.map((w) => w.workflowId)).toEqual([
      "ANIMAL_STATUS",
      "HORSE_DFI",
      "NUTRIENT_REQUIREMENTS",
    ]);
  });

  it("all workflows pass structural and semantic validation", () => {
    for (const wf of allWorkflows) {
      const result = validateWorkflow(wf);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    }
  });

  it("batch validation reports all 3 as valid with no duplicate IDs", () => {
    const batch = validateWorkflowBatch(allWorkflows);
    expect(batch.valid).toBe(true);
    expect(batch.results).toHaveLength(3);
    expect(batch.errors.filter((e) => e.severity === "error")).toEqual([]);
  });

  it("batch validation detects duplicate workflow IDs", () => {
    const batch = validateWorkflowBatch([
      ANIMAL_STATUS_WORKFLOW,
      { ...ANIMAL_STATUS_WORKFLOW, workflowId: "ANIMAL_STATUS" },
    ]);
    expect(batch.valid).toBe(false);
    expect(batch.errors.some((e) => e.code === "DUPLICATE_WORKFLOW_ID")).toBe(
      true,
    );
  });
});

describe("ANIMAL_STATUS workflow — step identity & ordering", () => {
  const wf = ANIMAL_STATUS_WORKFLOW;

  it("has correct identity", () => {
    expect(wf.workflowId).toBe("ANIMAL_STATUS");
    expect(wf.domain).toBe("animal-status");
    expect(wf.status).toBe("verified");
    expect(wf.supportedSpecies).toEqual(["horse"]);
  });

  it("has 7 steps in sequential order", () => {
    expect(wf.steps).toHaveLength(7);
    expect(wf.steps.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("has correct step IDs in order", () => {
    expect(wf.steps.map((s) => s.stepId)).toEqual([
      "ANIMAL_STATUS-01",
      "ANIMAL_STATUS-02",
      "ANIMAL_STATUS-03",
      "ANIMAL_STATUS-04",
      "ANIMAL_STATUS-05",
      "ANIMAL_STATUS-06",
      "ANIMAL_STATUS-07",
    ]);
  });

  it("entry and exit points reference existing steps", () => {
    expect(wf.entryPoints).toEqual(["ANIMAL_STATUS-01"]);
    expect(wf.exitPoints).toEqual(["ANIMAL_STATUS-07"]);
    const stepIds = new Set(wf.steps.map((s) => s.stepId));
    for (const ep of wf.entryPoints) expect(stepIds.has(ep)).toBe(true);
    for (const xp of wf.exitPoints) expect(stepIds.has(xp)).toBe(true);
  });
});

describe("HORSE_DFI workflow — step identity & ordering", () => {
  const wf = HORSE_DFI_WORKFLOW;

  it("has correct identity", () => {
    expect(wf.workflowId).toBe("HORSE_DFI");
    expect(wf.domain).toBe("consumption");
    expect(wf.status).toBe("verified");
    expect(wf.supportedSpecies).toEqual(["horse"]);
  });

  it("has 4 steps in sequential order", () => {
    expect(wf.steps).toHaveLength(4);
    expect(wf.steps.map((s) => s.order)).toEqual([1, 2, 3, 4]);
  });

  it("has correct step IDs in order", () => {
    expect(wf.steps.map((s) => s.stepId)).toEqual([
      "HORSE_DFI-01",
      "HORSE_DFI-02",
      "HORSE_DFI-03",
      "HORSE_DFI-04",
    ]);
  });

  it("declares the DFI formula with correct variables", () => {
    const step3 = wf.steps.find((s) => s.stepId === "HORSE_DFI-03");
    expect(step3).toBeDefined();
    expect(step3!.formulas).toHaveLength(1);
    const f = step3!.formulas[0]!;
    expect(f.formulaId).toBe("HORSE_DFI-FORMULA-01");
    expect(f.expression).toBe("DFI = (consumption / 100) × weight");
    expect(f.unit).toBe("kg/day");
    expect(f.inputRefs).toContain("consumption-range");
    expect(f.inputRefs).toContain("weightKg");
  });
});

describe("NUTRIENT_REQUIREMENTS workflow — step identity & ordering", () => {
  const wf = NUTRIENT_REQUIREMENTS_WORKFLOW;

  it("has correct identity", () => {
    expect(wf.workflowId).toBe("NUTRIENT_REQUIREMENTS");
    expect(wf.domain).toBe("nutrient-requirements");
    expect(wf.status).toBe("verified");
    expect(wf.supportedSpecies).toHaveLength(7);
  });

  it("has 3 steps in sequential order", () => {
    expect(wf.steps).toHaveLength(3);
    expect(wf.steps.map((s) => s.order)).toEqual([1, 2, 3]);
  });

  it("has correct step IDs in order", () => {
    expect(wf.steps.map((s) => s.stepId)).toEqual([
      "NUTRIENT_REQUIREMENTS-01",
      "NUTRIENT_REQUIREMENTS-02",
      "NUTRIENT_REQUIREMENTS-03",
    ]);
  });
});

// -----------------------------------------------------------------------------
// Validation — invariants preserved
// -----------------------------------------------------------------------------

describe("Validation — rejects invalid definitions", () => {
  it("rejects duplicate step IDs", () => {
    const bad = {
      ...ANIMAL_STATUS_WORKFLOW,
      steps: [
        ANIMAL_STATUS_WORKFLOW.steps[0],
        { ...ANIMAL_STATUS_WORKFLOW.steps[0], stepId: "ANIMAL_STATUS-01" },
      ],
    };
    const result = validateWorkflow(
      bad as unknown as Parameters<typeof validateWorkflow>[0],
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "DUPLICATE_STEP_ID")).toBe(
      true,
    );
  });

  it("rejects step order gaps", () => {
    const bad = {
      ...ANIMAL_STATUS_WORKFLOW,
      steps: ANIMAL_STATUS_WORKFLOW.steps.map((s, i) =>
        i === 0 ? { ...s, order: 5 } : s,
      ),
    };
    const result = validateWorkflow(bad);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "STEP_ORDER_GAP")).toBe(true);
  });

  it("rejects invalid transition targets", () => {
    const bad = {
      ...ANIMAL_STATUS_WORKFLOW,
      steps: ANIMAL_STATUS_WORKFLOW.steps.map((s) =>
        s.stepId === "ANIMAL_STATUS-01"
          ? { ...s, successTransitions: ["NONEXISTENT-99"] }
          : s,
      ),
    };
    const result = validateWorkflow(bad);
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.code === "INVALID_SUCCESS_TRANSITION"),
    ).toBe(true);
  });

  it("rejects invalid provenance category", () => {
    const bad = {
      ...ANIMAL_STATUS_WORKFLOW,
      steps: ANIMAL_STATUS_WORKFLOW.steps.map((s) =>
        s.stepId === "ANIMAL_STATUS-03"
          ? {
              ...s,
              dataSources: [
                { ...(s.dataSources[0] ?? {}), category: "unknown-category" },
              ],
            }
          : s,
      ),
    };
    const result = validateWorkflow(
      bad as unknown as Parameters<typeof validateWorkflow>[0],
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.code === "INVALID_PROVENANCE_CATEGORY"),
    ).toBe(true);
  });

  it("ValidationErrorCode type is exported", () => {
    // Type-level check: ValidationErrorCode is a union of string literal codes.
    const code: ValidationErrorCode = "DUPLICATE_STEP_ID";
    expect(code).toBe("DUPLICATE_STEP_ID");
  });
});

// -----------------------------------------------------------------------------
// Educational metadata — coverage preserved
// -----------------------------------------------------------------------------

describe("Educational metadata — extraction preserved", () => {
  it("registers all 3 workflows", () => {
    expect(listEducationalWorkflows()).toEqual([
      "HORSE_DFI",
      "ANIMAL_STATUS",
      "NUTRIENT_REQUIREMENTS",
    ]);
    for (const id of ["ANIMAL_STATUS", "HORSE_DFI", "NUTRIENT_REQUIREMENTS"]) {
      expect(hasEducationalWorkflow(id)).toBe(true);
      expect(getEducationalWorkflow(id)).toBeDefined();
    }
  });

  it("ANIMAL_STATUS educational metadata covers all 7 steps", () => {
    const edu = getEducationalWorkflow("ANIMAL_STATUS")!;
    expect(edu.steps).toHaveLength(7);
    expect(edu.completeness).toBe("complete");
    const stepIds = edu.steps.map((s) => s.stepId);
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

  it("HORSE_DFI educational metadata covers all 4 steps", () => {
    const edu = getEducationalWorkflow("HORSE_DFI")!;
    expect(edu.steps).toHaveLength(4);
    const stepIds = edu.steps.map((s) => s.stepId);
    expect(stepIds).toEqual([
      "HORSE_DFI-01",
      "HORSE_DFI-02",
      "HORSE_DFI-03",
      "HORSE_DFI-04",
    ]);
  });

  it("NUTRIENT_REQUIREMENTS educational metadata covers all 3 steps", () => {
    const edu = getEducationalWorkflow("NUTRIENT_REQUIREMENTS")!;
    expect(edu.steps).toHaveLength(3);
  });

  it("educational step IDs match canonical step IDs for every workflow", () => {
    for (const wf of [
      ANIMAL_STATUS_WORKFLOW,
      HORSE_DFI_WORKFLOW,
      NUTRIENT_REQUIREMENTS_WORKFLOW,
    ]) {
      const edu = getEducationalWorkflow(wf.workflowId)!;
      const canonicalIds = wf.steps.map((s) => s.stepId);
      const eduIds = edu.steps.map((s) => s.stepId);
      expect(eduIds).toEqual(canonicalIds);
    }
  });

  it("exported educational constants match registry", () => {
    expect(ANIMAL_STATUS_EDUCATIONAL.workflowId).toBe("ANIMAL_STATUS");
    expect(HORSE_DFI_EDUCATIONAL.workflowId).toBe("HORSE_DFI");
    expect(NUTRIENT_REQUIREMENTS_EDUCATIONAL.workflowId).toBe(
      "NUTRIENT_REQUIREMENTS",
    );
  });
});

// -----------------------------------------------------------------------------
// Publishing model — extraction preserved
// -----------------------------------------------------------------------------

describe("Publishing model — extraction preserved", () => {
  it("builds a publishing model for each workflow", () => {
    for (const wfId of [
      "ANIMAL_STATUS",
      "HORSE_DFI",
      "NUTRIENT_REQUIREMENTS",
    ]) {
      const model = buildPublishingModel({
        workflowId: wfId as WorkflowId,
        level: "overview",
      });
      expect(model.workflow.workflowId).toBe(wfId);
      expect(model.workflow.steps.length).toBeGreaterThan(0);
      expect(model.warnings).toEqual([]);
    }
  });

  it("publishing model step order matches canonical order", () => {
    const model = buildPublishingModel({
      workflowId: "ANIMAL_STATUS" as WorkflowId,
      level: "deep-dive",
    });
    const canonicalIds = ANIMAL_STATUS_WORKFLOW.steps.map((s) => s.stepId);
    const modelIds = model.workflow.steps.map((s) => s.stepId);
    expect(modelIds).toEqual(canonicalIds);
    const canonicalOrders = ANIMAL_STATUS_WORKFLOW.steps.map((s) => s.order);
    const modelOrders = model.workflow.steps.map((s) => s.stepNumber);
    expect(modelOrders).toEqual(canonicalOrders);
  });

  it("validatePublishingModel returns valid for built models", () => {
    for (const wfId of [
      "ANIMAL_STATUS",
      "HORSE_DFI",
      "NUTRIENT_REQUIREMENTS",
    ]) {
      const model = buildPublishingModel({
        workflowId: wfId as WorkflowId,
        level: "overview",
      });
      const report = validatePublishingModel(model);
      expect(report.valid).toBe(true);
    }
  });

  it("listPublishableWorkflows returns all 3 workflows", () => {
    const publishable = listPublishableWorkflows();
    expect(publishable).toHaveLength(3);
    expect(publishable.sort()).toEqual(
      ["ANIMAL_STATUS", "HORSE_DFI", "NUTRIENT_REQUIREMENTS"].sort(),
    );
  });

  it("buildPublishingModel throws for unknown workflow", () => {
    expect(() =>
      buildPublishingModel({
        workflowId: "UNKNOWN_WF" as WorkflowId,
        level: "overview",
      }),
    ).toThrow("Workflow definition not found");
  });
});
