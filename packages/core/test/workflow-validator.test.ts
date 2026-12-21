//==========================================================================================//
//  Workflow — Validator Tests                                                              //
//  Tests for the structural and semantic validation engine.                                //
//==========================================================================================//

import { describe, it, expect } from "vitest";
import {
  validateWorkflow,
  validateWorkflowBatch,
  ValidationErrorCode,
  type WorkflowDefinition,
  type WorkflowStep,
} from "../calc/workflow/validator";
import { validateWorkflowStep } from "../calc/workflow/schema";

// -----------------------------------------------------------------------------
// Test fixtures
// -----------------------------------------------------------------------------

function step(overrides: Partial<WorkflowStep> = {}): WorkflowStep {
  return {
    stepId: "TEST_WF-01",
    order: 1,
    title: "Test Step",
    description: "A test step.",
    operationType: "validation",
    implementationRef: {
      package: "@vetwo/feed-core",
      module: "calc/test/module.ts",
      filePath: "packages/core/calc/test/module.ts",
      exportedName: "testFunction",
      verified: true,
    },
    inputs: [],
    outputs: [],
    dataSources: [],
    formulas: [],
    validationRules: [],
    preconditions: [],
    successTransitions: [],
    failureTransitions: [],
    relatedSteps: [],
    ...overrides,
  };
}

function workflow(
  overrides: Partial<WorkflowDefinition> = {},
): WorkflowDefinition {
  return {
    workflowId: "TEST_WF",
    name: "Test Workflow",
    description: "A test workflow.",
    domain: "test",
    version: "1.0.0",
    supportedSpecies: ["horse"],
    status: "verified",
    steps: [step()],
    entryPoints: ["TEST_WF-01"],
    exitPoints: ["TEST_WF-01"],
    relatedWorkflows: [],
    ...overrides,
  };
}

// -----------------------------------------------------------------------------
// validateWorkflow tests — valid definitions
// -----------------------------------------------------------------------------

describe("validateWorkflow — valid definitions", () => {
  it("returns valid for a simple linear workflow", () => {
    const result = validateWorkflow(workflow());
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("returns valid for a workflow with multiple steps and transitions", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            successTransitions: ["TEST_WF-02"],
          }),
          step({
            stepId: "TEST_WF-02",
            order: 2,
            successTransitions: ["TEST_WF-03"],
          }),
          step({ stepId: "TEST_WF-03", order: 3 }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-03"],
      }),
    );
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("returns valid for a workflow with failure transitions", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            successTransitions: ["TEST_WF-02"],
            failureTransitions: ["TEST_WF-03"],
          }),
          step({ stepId: "TEST_WF-02", order: 2 }),
          step({ stepId: "TEST_WF-03", order: 3 }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-02", "TEST_WF-03"],
      }),
    );
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("returns valid for a workflow with no entry points", () => {
    const result = validateWorkflow(
      workflow({
        entryPoints: [],
        exitPoints: [],
      }),
    );
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("returns valid for species-agnostic workflow", () => {
    const result = validateWorkflow(workflow({ supportedSpecies: [] }));
    expect(result.valid).toBe(true);
  });

  it("returns valid for all seven species", () => {
    const result = validateWorkflow(
      workflow({
        supportedSpecies: [
          "horse",
          "dairy",
          "beef",
          "goat",
          "sheep",
          "rabbit",
          "poultry",
        ],
      }),
    );
    expect(result.valid).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — duplicate step IDs
// -----------------------------------------------------------------------------

describe("validateWorkflow — duplicate step IDs", () => {
  it("detects duplicate step IDs", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({ stepId: "TEST_WF-01", order: 1 }),
          step({ stepId: "TEST_WF-01", order: 2 }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.DUPLICATE_STEP_ID,
      ),
    ).toBe(true);
  });

  it("detects duplicate step orders", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({ stepId: "TEST_WF-01", order: 1 }),
          step({ stepId: "TEST_WF-02", order: 1 }),
        ],
        entryPoints: ["TEST_WF-01", "TEST_WF-02"],
        exitPoints: ["TEST_WF-01", "TEST_WF-02"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.STEP_ORDER_DUPLICATE,
      ),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — step order gaps
// -----------------------------------------------------------------------------

describe("validateWorkflow — step order gaps", () => {
  it("detects missing step order", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({ stepId: "TEST_WF-01", order: 1 }),
          step({ stepId: "TEST_WF-02", order: 3 }),
        ],
        entryPoints: ["TEST_WF-01", "TEST_WF-02"],
        exitPoints: ["TEST_WF-01", "TEST_WF-02"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.code === ValidationErrorCode.STEP_ORDER_GAP),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — invalid transitions
// -----------------------------------------------------------------------------

describe("validateWorkflow — invalid transitions", () => {
  it("detects invalid success transition target", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            successTransitions: ["TEST_WF-99"],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.INVALID_SUCCESS_TRANSITION,
      ),
    ).toBe(true);
  });

  it("detects invalid failure transition target", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            failureTransitions: ["TEST_WF-99"],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.INVALID_FAILURE_TRANSITION,
      ),
    ).toBe(true);
  });

  it("detects invalid consumer step reference", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            outputs: [
              {
                outputId: "out-1",
                name: "Out",
                description: "An output.",
                dataType: "string",
                origin: "computed",
                consumerStepId: "TEST_WF-99",
              },
            ],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.INVALID_CONSUMER_STEP,
      ),
    ).toBe(true);
  });

  it("detects invalid related step reference", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            relatedSteps: ["TEST_WF-99"],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.INVALID_RELATED_STEP,
      ),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — entry/exit points
// -----------------------------------------------------------------------------

describe("validateWorkflow — entry and exit points", () => {
  it("detects missing entry point", () => {
    const result = validateWorkflow(
      workflow({
        entryPoints: ["NONEXISTENT"],
        exitPoints: [],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.MISSING_ENTRY_POINT,
      ),
    ).toBe(true);
  });

  it("detects missing exit point", () => {
    const result = validateWorkflow(
      workflow({
        entryPoints: [],
        exitPoints: ["NONEXISTENT"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.MISSING_EXIT_POINT,
      ),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — cycles
// -----------------------------------------------------------------------------

describe("validateWorkflow — cycles", () => {
  it("detects cycles in success transitions", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            successTransitions: ["TEST_WF-02"],
          }),
          step({
            stepId: "TEST_WF-02",
            order: 2,
            successTransitions: ["TEST_WF-01"],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01", "TEST_WF-02"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.code === ValidationErrorCode.CYCLE_DETECTED),
    ).toBe(true);
  });

  it("accepts acyclic workflows", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            successTransitions: ["TEST_WF-02"],
          }),
          step({
            stepId: "TEST_WF-02",
            order: 2,
            successTransitions: ["TEST_WF-03"],
          }),
          step({ stepId: "TEST_WF-03", order: 3 }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-03"],
      }),
    );
    expect(result.valid).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — unreachable steps
// -----------------------------------------------------------------------------

describe("validateWorkflow — unreachable steps", () => {
  it("warns about unreachable steps", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({ stepId: "TEST_WF-01", order: 1 }),
          step({ stepId: "TEST_WF-02", order: 2 }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(true); // unreachable is a warning, not error
    const warnings = result.errors.filter((e) => e.severity === "warning");
    expect(
      warnings.some((e) => e.code === ValidationErrorCode.UNREACHABLE_STEP),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — duplicate input/output IDs
// -----------------------------------------------------------------------------

describe("validateWorkflow — duplicate input/output IDs", () => {
  it("detects duplicate input IDs within a step", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            inputs: [
              {
                inputId: "in-1",
                name: "In1",
                description: "First input.",
                dataType: "string",
                source: "caller",
              },
              {
                inputId: "in-1",
                name: "In1Dup",
                description: "Duplicate input.",
                dataType: "string",
                source: "caller",
              },
            ],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.DUPLICATE_INPUT_ID,
      ),
    ).toBe(true);
  });

  it("detects duplicate output IDs within a step", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            outputs: [
              {
                outputId: "out-1",
                name: "Out1",
                description: "First output.",
                dataType: "string",
                origin: "computed",
              },
              {
                outputId: "out-1",
                name: "Out1Dup",
                description: "Duplicate output.",
                dataType: "string",
                origin: "computed",
              },
            ],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.DUPLICATE_OUTPUT_ID,
      ),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — formula validation
// -----------------------------------------------------------------------------

describe("validateWorkflow — formula validation", () => {
  it("detects duplicate formula IDs within a step", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            formulas: [
              {
                formulaId: "TEST_WF-FORMULA-01",
                name: "F1",
                expression: "x + y",
                variables: [],
                inputRefs: [],
                outputRefs: [],
              },
              {
                formulaId: "TEST_WF-FORMULA-01",
                name: "F1Dup",
                expression: "x + y",
                variables: [],
                inputRefs: [],
                outputRefs: [],
              },
            ],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.DUPLICATE_FORMULA_ID,
      ),
    ).toBe(true);
  });

  it("detects formula input ref not declared", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            formulas: [
              {
                formulaId: "TEST_WF-FORMULA-01",
                name: "F1",
                expression: "x + y",
                variables: [],
                inputRefs: ["undeclared-input"],
                outputRefs: [],
              },
            ],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.FORMULA_INPUT_NOT_DECLARED,
      ),
    ).toBe(true);
  });

  it("detects formula output ref not declared", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            formulas: [
              {
                formulaId: "TEST_WF-FORMULA-01",
                name: "F1",
                expression: "x + y",
                variables: [],
                inputRefs: [],
                outputRefs: ["undeclared-output"],
              },
            ],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.FORMULA_OUTPUT_NOT_DECLARED,
      ),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — provenance validation
// -----------------------------------------------------------------------------

describe("validateWorkflow — provenance validation", () => {
  it("detects invalid provenance category", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            dataSources: [
              {
                category: "unknown" as any,
                sourceName: "Test",
                description: "Test source.",
              },
            ],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.INVALID_PROVENANCE_CATEGORY,
      ),
    ).toBe(true);
  });

  it("detects missing provenance description", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            dataSources: [
              { category: "canonical", sourceName: "Test", description: "" },
            ],
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.MISSING_PROVENANCE_DESCRIPTION,
      ),
    ).toBe(true);
  });

  it("accepts all four provenance categories", () => {
    for (const category of [
      "canonical",
      "generated",
      "runtime",
      "derived",
    ] as const) {
      const result = validateWorkflow(
        workflow({
          steps: [
            step({
              stepId: "TEST_WF-01",
              order: 1,
              dataSources: [
                {
                  category,
                  sourceName: "Test Source",
                  description: `A ${category} source.`,
                },
              ],
            }),
          ],
          entryPoints: ["TEST_WF-01"],
          exitPoints: ["TEST_WF-01"],
        }),
      );
      const categoryErrors = result.errors.filter(
        (e) => e.code === ValidationErrorCode.INVALID_PROVENANCE_CATEGORY,
      );
      expect(categoryErrors).toEqual(
        [],
        `Category ${category} should be accepted`,
      );
    }
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — species validation
// -----------------------------------------------------------------------------

describe("validateWorkflow — species validation", () => {
  it("accepts all seven species", () => {
    const result = validateWorkflow(
      workflow({
        supportedSpecies: [
          "horse",
          "dairy",
          "beef",
          "goat",
          "sheep",
          "rabbit",
          "poultry",
        ],
      }),
    );
    const speciesErrors = result.errors.filter(
      (e) => e.code === "INVALID_SPECIES",
    );
    expect(speciesErrors).toEqual([]);
  });

  it("rejects unknown species", () => {
    const result = validateWorkflow(
      workflow({ supportedSpecies: ["cattle" as any] }),
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "INVALID_SPECIES")).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflow tests — structural validation errors
// -----------------------------------------------------------------------------

describe("validateWorkflow — structural validation", () => {
  it("reports schema validation errors for missing required fields", () => {
    const result = validateWorkflow(
      workflow({
        steps: [
          step({
            stepId: "TEST_WF-01",
            order: 1,
            implementationRef: {
              package: "",
              module: "",
              filePath: "",
              exportedName: "",
            } as any,
          }),
        ],
        entryPoints: ["TEST_WF-01"],
        exitPoints: ["TEST_WF-01"],
      }),
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.SCHEMA_VALIDATION_ERROR,
      ),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflowBatch tests
// -----------------------------------------------------------------------------

describe("validateWorkflowBatch", () => {
  it("validates multiple definitions", () => {
    const result = validateWorkflowBatch([
      workflow({
        workflowId: "WF_1",
        steps: [step({ stepId: "WF_1-01", order: 1 })],
        entryPoints: ["WF_1-01"],
        exitPoints: ["WF_1-01"],
      }),
      workflow({
        workflowId: "WF_2",
        steps: [step({ stepId: "WF_2-01", order: 1 })],
        entryPoints: ["WF_2-01"],
        exitPoints: ["WF_2-01"],
      }),
    ]);
    expect(result.valid).toBe(true);
    expect(result.results).toHaveLength(2);
    expect(result.results.every((r) => r.valid)).toBe(true);
  });

  it("detects duplicate workflow IDs across definitions", () => {
    const result = validateWorkflowBatch([
      workflow({
        workflowId: "DUP_WF",
        steps: [step({ stepId: "DUP_WF-01", order: 1 })],
        entryPoints: ["DUP_WF-01"],
        exitPoints: ["DUP_WF-01"],
      }),
      workflow({
        workflowId: "DUP_WF",
        steps: [step({ stepId: "DUP_WF-01", order: 1 })],
        entryPoints: ["DUP_WF-01"],
        exitPoints: ["DUP_WF-01"],
      }),
    ]);
    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === ValidationErrorCode.DUPLICATE_WORKFLOW_ID,
      ),
    ).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// ValidationErrorCode export test
// -----------------------------------------------------------------------------

describe("ValidationErrorCode", () => {
  it("exports all expected error codes", () => {
    expect(ValidationErrorCode.DUPLICATE_STEP_ID).toBe("DUPLICATE_STEP_ID");
    expect(ValidationErrorCode.STEP_ORDER_GAP).toBe("STEP_ORDER_GAP");
    expect(ValidationErrorCode.INVALID_SUCCESS_TRANSITION).toBe(
      "INVALID_SUCCESS_TRANSITION",
    );
    expect(ValidationErrorCode.CYCLE_DETECTED).toBe("CYCLE_DETECTED");
    expect(ValidationErrorCode.INVALID_PROVENANCE_CATEGORY).toBe(
      "INVALID_PROVENANCE_CATEGORY",
    );
    expect(ValidationErrorCode.DUPLICATE_WORKFLOW_ID).toBe(
      "DUPLICATE_WORKFLOW_ID",
    );
  });
});
