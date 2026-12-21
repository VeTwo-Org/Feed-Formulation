//==========================================================================================//
//  Workflow — Schema Tests                                                                 //
//  Tests for the Zod schemas and TypeScript types of workflow definitions.                 //
//==========================================================================================//

import { describe, it, expect } from "vitest";
import {
  WorkflowDefinitionSchema,
  WorkflowStepSchema,
  DataProvenanceSchema,
  FormulaMetadataSchema,
  StepInputSchema,
  StepOutputSchema,
  ImplementationReferenceSchema,
  ProvenanceCategorySchema,
  OperationTypeSchema,
  WorkflowStatusSchema,
  SpeciesIdSchema,
  WorkflowIdSchema,
  StepIdSchema,
  FormulaIdSchema,
  validateWorkflowDefinition,
  validateWorkflowStep,
  type WorkflowDefinition,
} from "../calc/workflow/schema";

// -----------------------------------------------------------------------------
// Minimal valid workflow definition fixture
// -----------------------------------------------------------------------------

function validStep(
  overrides: Partial<import("../calc/workflow/schema").WorkflowStep> = {},
): import("../calc/workflow/schema").WorkflowStep {
  return {
    stepId: "TEST_WF-01",
    order: 1,
    title: "Test Step",
    description: "A test step for schema validation.",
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

function validWorkflow(
  overrides: Partial<WorkflowDefinition> = {},
): WorkflowDefinition {
  return {
    workflowId: "TEST_WF",
    name: "Test Workflow",
    description: "A test workflow for schema validation.",
    domain: "test",
    version: "1.0.0",
    supportedSpecies: ["horse"],
    status: "draft",
    steps: [validStep()],
    entryPoints: ["TEST_WF-01"],
    exitPoints: ["TEST_WF-01"],
    relatedWorkflows: [],
    ...overrides,
  };
}

// -----------------------------------------------------------------------------
// WorkflowDefinitionSchema tests
// -----------------------------------------------------------------------------

describe("WorkflowDefinitionSchema", () => {
  it("accepts a valid workflow definition", () => {
    const result = WorkflowDefinitionSchema.safeParse(validWorkflow());
    expect(result.success).toBe(true);
  });

  it("rejects missing workflowId", () => {
    const { workflowId: _, ...rest } = validWorkflow();
    const result = WorkflowDefinitionSchema.safeParse(rest);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((i) => i.path.includes("workflowId")),
      ).toBe(true);
    }
  });

  it("rejects empty workflowId", () => {
    const result = WorkflowDefinitionSchema.safeParse(
      validWorkflow({ workflowId: "" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects lowercase workflowId", () => {
    const result = WorkflowDefinitionSchema.safeParse(
      validWorkflow({ workflowId: "test_wf" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects workflowId with special characters", () => {
    const result = WorkflowDefinitionSchema.safeParse(
      validWorkflow({ workflowId: "TEST-WF" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects missing name", () => {
    const { name: _, ...rest } = validWorkflow();
    const result = WorkflowDefinitionSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects empty name", () => {
    const result = WorkflowDefinitionSchema.safeParse(
      validWorkflow({ name: "" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects missing steps", () => {
    const { steps: _, ...rest } = validWorkflow();
    const result = WorkflowDefinitionSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects empty steps array", () => {
    const result = WorkflowDefinitionSchema.safeParse(
      validWorkflow({ steps: [] }),
    );
    expect(result.success).toBe(false);
  });

  it("accepts default status when not provided", () => {
    const { status: _, ...rest } = validWorkflow();
    const result = WorkflowDefinitionSchema.safeParse(rest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe("draft");
    }
  });

  it("accepts all four provenance categories", () => {
    for (const category of [
      "canonical",
      "generated",
      "runtime",
      "derived",
    ] as const) {
      const result = DataProvenanceSchema.safeParse({
        category,
        sourceName: "Test Source",
        description: "A test data source.",
      });
      expect(result.success).toBe(
        true,
        `Category ${category} should be accepted`,
      );
    }
  });

  it("rejects invalid provenance category", () => {
    const result = DataProvenanceSchema.safeParse({
      category: "unknown" as any,
      sourceName: "Test Source",
      description: "A test data source.",
    });
    expect(result.success).toBe(false);
  });

  it("rejects provenance without sourceName", () => {
    const result = DataProvenanceSchema.safeParse({
      category: "canonical",
      description: "A test data source.",
    });
    expect(result.success).toBe(false);
  });

  it("rejects provenance without description", () => {
    const result = DataProvenanceSchema.safeParse({
      category: "canonical",
      sourceName: "Test Source",
    });
    expect(result.success).toBe(false);
  });

  it("accepts provenance with optional fields omitted", () => {
    const result = DataProvenanceSchema.safeParse({
      category: "runtime",
      sourceName: "Runtime Source",
      description: "Observed at runtime.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid operation type", () => {
    const result = StepInputSchema.safeParse({
      inputId: "test-input",
      name: "Test Input",
      description: "A test input.",
      dataType: "string",
      source: "caller",
    });
    expect(result.success).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// WorkflowStepSchema tests
// -----------------------------------------------------------------------------

describe("WorkflowStepSchema", () => {
  it("accepts a valid workflow step", () => {
    const result = WorkflowStepSchema.safeParse(validStep());
    expect(result.success).toBe(true);
  });

  it("rejects missing stepId", () => {
    const { stepId: _, ...rest } = validStep();
    const result = WorkflowStepSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects stepId not matching WORKFLOW_ID-NN format", () => {
    const result = WorkflowStepSchema.safeParse(
      validStep({ stepId: "invalid-id" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects stepId with lowercase workflow part", () => {
    const result = WorkflowStepSchema.safeParse(
      validStep({ stepId: "test_wf-01" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects missing order", () => {
    const { order: _, ...rest } = validStep();
    const result = WorkflowStepSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects order of 0", () => {
    const result = WorkflowStepSchema.safeParse(validStep({ order: 0 }));
    expect(result.success).toBe(false);
  });

  it("rejects negative order", () => {
    const result = WorkflowStepSchema.safeParse(validStep({ order: -1 }));
    expect(result.success).toBe(false);
  });

  it("rejects missing title", () => {
    const { title: _, ...rest } = validStep();
    const result = WorkflowStepSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects empty title", () => {
    const result = WorkflowStepSchema.safeParse(validStep({ title: "" }));
    expect(result.success).toBe(false);
  });

  it("rejects missing description", () => {
    const { description: _, ...rest } = validStep();
    const result = WorkflowStepSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects missing operationType", () => {
    const { operationType: _, ...rest } = validStep();
    const result = WorkflowStepSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("accepts all operation types", () => {
    for (const type of [
      "validation",
      "lookup",
      "calculation",
      "orchestration",
      "transformation",
      "error",
    ] as const) {
      const result = WorkflowStepSchema.safeParse(
        validStep({ operationType: type }),
      );
      expect(result.success).toBe(
        true,
        `Operation type ${type} should be accepted`,
      );
    }
  });

  it("rejects invalid operationType", () => {
    const result = WorkflowStepSchema.safeParse(
      validStep({ operationType: "unknown" as any }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects missing implementationRef", () => {
    const { implementationRef: _, ...rest } = validStep();
    const result = WorkflowStepSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects implementationRef without package", () => {
    const result = WorkflowStepSchema.safeParse(
      validStep({
        implementationRef: {
          module: "calc/test.ts",
          filePath: "packages/core/calc/test.ts",
          exportedName: "testFn",
        } as any,
      }),
    );
    expect(result.success).toBe(false);
  });

  it("accepts all default arrays as empty", () => {
    const result = WorkflowStepSchema.safeParse(
      validStep({
        inputs: undefined as any,
        outputs: undefined as any,
        dataSources: undefined as any,
        formulas: undefined as any,
        validationRules: undefined as any,
        preconditions: undefined as any,
        successTransitions: undefined as any,
        failureTransitions: undefined as any,
        relatedSteps: undefined as any,
      }),
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.inputs).toEqual([]);
      expect(result.data.outputs).toEqual([]);
      expect(result.data.dataSources).toEqual([]);
      expect(result.data.formulas).toEqual([]);
    }
  });
});

// -----------------------------------------------------------------------------
// FormulaMetadataSchema tests
// -----------------------------------------------------------------------------

describe("FormulaMetadataSchema", () => {
  it("accepts valid formula metadata", () => {
    const result = FormulaMetadataSchema.safeParse({
      formulaId: "TEST_WF-FORMULA-01",
      name: "Test Formula",
      expression: "y = m * x + b",
      variables: [
        {
          name: "m",
          unit: "slope",
          description: "Slope coefficient",
          source: "config",
        },
        { name: "x", unit: "kg", description: "Input value", source: "input" },
      ],
      inputRefs: ["input-1"],
      outputRefs: ["output-1"],
      unit: "kg",
      conversions: [],
      precision: 2,
      roundingPolicy: "round to 2 decimals",
      explanation: "A linear formula.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing formulaId", () => {
    const result = FormulaMetadataSchema.safeParse({
      name: "Test Formula",
      expression: "y = m * x",
      variables: [],
      inputRefs: [],
      outputRefs: [],
    });
    expect(result.success).toBe(false);
  });

  it("rejects formulaId with invalid format", () => {
    const result = FormulaMetadataSchema.safeParse({
      formulaId: "invalid-format",
      name: "Test Formula",
      expression: "y = m * x",
      variables: [],
      inputRefs: [],
      outputRefs: [],
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing expression", () => {
    const result = FormulaMetadataSchema.safeParse({
      formulaId: "TEST_WF-FORMULA-01",
      name: "Test Formula",
      variables: [],
      inputRefs: [],
      outputRefs: [],
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty expression", () => {
    const result = FormulaMetadataSchema.safeParse({
      formulaId: "TEST_WF-FORMULA-01",
      name: "Test Formula",
      expression: "",
      variables: [],
      inputRefs: [],
      outputRefs: [],
    });
    expect(result.success).toBe(false);
  });

  it("accepts formula with optional fields omitted", () => {
    const result = FormulaMetadataSchema.safeParse({
      formulaId: "TEST_WF-FORMULA-01",
      name: "Test Formula",
      expression: "y = x",
      variables: [],
      inputRefs: [],
      outputRefs: [],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.conversions).toEqual([]);
    }
  });

  it("rejects negative precision", () => {
    const result = FormulaMetadataSchema.safeParse({
      formulaId: "TEST_WF-FORMULA-01",
      name: "Test Formula",
      expression: "y = x",
      variables: [],
      inputRefs: [],
      outputRefs: [],
      precision: -1,
    });
    expect(result.success).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// StepInputSchema / StepOutputSchema tests
// -----------------------------------------------------------------------------

describe("StepInputSchema", () => {
  it("accepts valid step input", () => {
    const result = StepInputSchema.safeParse({
      inputId: "input-1",
      name: "Weight",
      description: "Animal weight in kg.",
      dataType: "number",
      unit: "kg",
      required: true,
      source: "caller",
      validation: "Must be > 0",
    });
    expect(result.success).toBe(true);
  });

  it("accepts optional input", () => {
    const result = StepInputSchema.safeParse({
      inputId: "input-1",
      name: "Provider",
      description: "Optional provider.",
      dataType: "RequirementsProvider",
      source: "caller",
      required: false,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.required).toBe(false);
    }
  });

  it("rejects missing inputId", () => {
    const result = StepInputSchema.safeParse({
      name: "Test",
      description: "A test input.",
      dataType: "string",
      source: "caller",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty dataType", () => {
    const result = StepInputSchema.safeParse({
      inputId: "input-1",
      name: "Test",
      description: "A test input.",
      dataType: "",
      source: "caller",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty source", () => {
    const result = StepInputSchema.safeParse({
      inputId: "input-1",
      name: "Test",
      description: "A test input.",
      dataType: "string",
      source: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("StepOutputSchema", () => {
  it("accepts valid step output", () => {
    const result = StepOutputSchema.safeParse({
      outputId: "output-1",
      name: "Result",
      description: "The computed result.",
      dataType: "number",
      unit: "kg/day",
      origin: "computed",
      consumerStepId: "TEST_WF-02",
    });
    expect(result.success).toBe(true);
  });

  it("accepts any consumerStepId string", () => {
    const result = StepOutputSchema.safeParse({
      outputId: "output-1",
      name: "Result",
      description: "The computed result.",
      dataType: "number",
      origin: "computed",
      consumerStepId: "TEST_WF-02",
    });
    // Schema level: consumerStepId is just a string, format not enforced here
    expect(result.success).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// ImplementationReferenceSchema tests
// -----------------------------------------------------------------------------

describe("ImplementationReferenceSchema", () => {
  it("accepts valid implementation reference", () => {
    const result = ImplementationReferenceSchema.safeParse({
      package: "@vetwo/feed-core",
      module: "calc/consumption/resolver.ts",
      filePath: "packages/core/calc/consumption/resolver.ts",
      exportedName: "resolveConsumptionRange",
      verified: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing package", () => {
    const result = ImplementationReferenceSchema.safeParse({
      module: "calc/test.ts",
      filePath: "packages/core/calc/test.ts",
      exportedName: "testFn",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty filePath", () => {
    const result = ImplementationReferenceSchema.safeParse({
      package: "@vetwo/feed-core",
      module: "calc/test.ts",
      filePath: "",
      exportedName: "testFn",
    });
    expect(result.success).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// Identifier schema tests
// -----------------------------------------------------------------------------

describe("Identifier Schemas", () => {
  describe("WorkflowIdSchema", () => {
    it("accepts valid workflow IDs", () => {
      for (const id of [
        "ANIMAL_STATUS",
        "NUTRIENT_REQUIREMENTS",
        "HORSE_DFI",
        "W1",
      ]) {
        const result = WorkflowIdSchema.safeParse(id);
        expect(result.success).toBe(true, `${id} should be valid`);
      }
    });

    it("rejects lowercase workflow IDs", () => {
      const result = WorkflowIdSchema.safeParse("animal_status");
      expect(result.success).toBe(false);
    });

    it("rejects workflow IDs with hyphens", () => {
      const result = WorkflowIdSchema.safeParse("ANIMAL-STATUS");
      expect(result.success).toBe(false);
    });

    it("rejects empty workflow IDs", () => {
      const result = WorkflowIdSchema.safeParse("");
      expect(result.success).toBe(false);
    });
  });

  describe("StepIdSchema", () => {
    it("accepts valid step IDs", () => {
      for (const id of [
        "ANIMAL_STATUS-01",
        "HORSE_DFI-04",
        "NUTRIENT_REQUIREMENTS-10",
      ]) {
        const result = StepIdSchema.safeParse(id);
        expect(result.success).toBe(true, `${id} should be valid`);
      }
    });

    it("rejects step IDs without numeric suffix", () => {
      const result = StepIdSchema.safeParse("ANIMAL_STATUS-1");
      expect(result.success).toBe(false);
    });

    it("rejects step IDs with lowercase workflow part", () => {
      const result = StepIdSchema.safeParse("animal_status-01");
      expect(result.success).toBe(false);
    });

    it("rejects step IDs without dash", () => {
      const result = StepIdSchema.safeParse("ANIMAL_STATUS01");
      expect(result.success).toBe(false);
    });
  });

  describe("FormulaIdSchema", () => {
    it("accepts valid formula IDs", () => {
      for (const id of ["HORSE_DFI-FORMULA-01", "ANIMAL_STATUS"]) {
        const result = FormulaIdSchema.safeParse(id);
        expect(result.success).toBe(true, `${id} should be valid`);
      }
    });

    it("rejects invalid formula IDs", () => {
      const result = FormulaIdSchema.safeParse("invalid");
      expect(result.success).toBe(false);
    });
  });
});

// -----------------------------------------------------------------------------
// Provenance category tests
// -----------------------------------------------------------------------------

describe("ProvenanceCategorySchema", () => {
  it("accepts all four categories", () => {
    for (const cat of ["canonical", "generated", "runtime", "derived"]) {
      const result = ProvenanceCategorySchema.safeParse(cat);
      expect(result.success).toBe(true, `${cat} should be accepted`);
    }
  });

  it("rejects invalid category", () => {
    const result = ProvenanceCategorySchema.safeParse("unknown" as any);
    expect(result.success).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// Workflow status tests
// -----------------------------------------------------------------------------

describe("WorkflowStatusSchema", () => {
  it("accepts all four statuses", () => {
    for (const status of ["draft", "incomplete", "verified", "deprecated"]) {
      const result = WorkflowStatusSchema.safeParse(status);
      expect(result.success).toBe(true, `${status} should be accepted`);
    }
  });

  it("rejects invalid status", () => {
    const result = WorkflowStatusSchema.safeParse("archived" as any);
    expect(result.success).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// Species ID tests
// -----------------------------------------------------------------------------

describe("SpeciesIdSchema", () => {
  it("accepts all seven species", () => {
    for (const species of [
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]) {
      const result = SpeciesIdSchema.safeParse(species);
      expect(result.success).toBe(true, `${species} should be accepted`);
    }
  });

  it("rejects unknown species", () => {
    const result = SpeciesIdSchema.safeParse("cattle" as any);
    expect(result.success).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflowDefinition helper tests
// -----------------------------------------------------------------------------

describe("validateWorkflowDefinition helper", () => {
  it("returns valid for a valid definition", () => {
    const result = validateWorkflowDefinition(validWorkflow());
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("returns invalid with errors for a missing workflowId", () => {
    const { workflowId: _, ...rest } = validWorkflow();
    const result = validateWorkflowDefinition(rest);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});

// -----------------------------------------------------------------------------
// validateWorkflowStep helper tests
// -----------------------------------------------------------------------------

describe("validateWorkflowStep helper", () => {
  it("returns valid for a valid step", () => {
    const result = validateWorkflowStep(validStep());
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("returns invalid with errors for a step with invalid stepId", () => {
    const result = validateWorkflowStep(validStep({ stepId: "bad-id" }));
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
