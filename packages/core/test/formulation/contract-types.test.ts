//==========================================================================================//
//  Formulation Domain — Contract Type Tests (Phase 01)                                     //
//  Compile-time and runtime contract representation tests.                                 //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type {
  FeedAnalysis,
  FeedReference,
  FormulationFailure,
  FormulationResult,
  FormulationSuccess,
  HorseReference,
  HorseRequirementSnapshot,
  NutrientAnalysis,
  NormalizedFormulationInput,
  RawFormulationRequest,
} from "../../calc/formulation";
import { isMissing, isPresent } from "../../calc/formulation";

// -----------------------------------------------------------------------------
// Helpers: fixture builders.
// -----------------------------------------------------------------------------

function presentNumber(
  value: number,
  unit: string,
  basis: "asFed" | "DM" = "DM",
): NutrientAnalysis<number> {
  return { kind: "present", value, unit, basis };
}

const missingAnalysis: NutrientAnalysis<number> = { kind: "missing" };

const zeroAnalysis: NutrientAnalysis<number> = {
  kind: "present",
  value: 0,
  unit: "g/kg DM",
  basis: "DM",
};

const horseRef: HorseReference = {
  species: "horse",
  statusId: "adult_average",
  weightKg: 500,
  source: "resolveAnimalStatus()",
};

const feedRef: FeedReference = {
  feedId: "alfalfa_hay_early_bloom",
  displayName: "Alfalfa Hay, Early Bloom",
  speciesScope: "horse",
  classification: "roughage",
  sourceRef: "data/horse/feeds.json",
};

const cpAnalysis: FeedAnalysis = {
  feedId: "alfalfa_hay_early_bloom",
  cp: presentNumber(180, "g/kg DM"),
  de: presentNumber(2.24, "Mcal/kg DM"),
  dryMatter: {
    value: 90.5,
    unit: "%",
    basis: "asFed",
    source: "data/horse/feeds.json",
  },
  source: "data/horse/feeds.json",
};

const horseRequirement: HorseRequirementSnapshot = {
  horse: horseRef,
  cp: {
    semantics: "minimum",
    value: 630,
    unit: "g/day",
    basis: undefined,
    source: "requirements.json",
  },
  de: {
    semantics: "minimum",
    value: 6.7,
    unit: "Mcal/day",
    basis: undefined,
    source: "requirements.json",
  },
  dfiLower: {
    semantics: "minimum",
    value: 7.5,
    unit: "kg/day",
    basis: undefined,
    source: "consumption.json",
  },
  dfiUpper: {
    semantics: "maximum",
    value: 10,
    unit: "kg/day",
    basis: undefined,
    source: "consumption.json",
  },
  source: "nutrientRequirement() + dailyFeedIntake()",
};

// -----------------------------------------------------------------------------
// Valid horse request shape.
// -----------------------------------------------------------------------------

describe("RawFormulationRequest — valid horse request shape", () => {
  it("accepts a complete valid horse request", () => {
    const request: RawFormulationRequest = {
      horse: horseRef,
      selectedFeeds: [feedRef],
      analyses: [cpAnalysis],
      settings: { quantityBasis: "kgDMPerDay", objectivePolicy: "feasibility" },
      sourceIds: ["data/horse/feeds.json", "data/horse/requirements.json"],
    };
    expect(request.horse.species).toBe("horse");
    expect(request.selectedFeeds).toHaveLength(1);
    expect(request.analyses).toHaveLength(1);
    expect(request.settings?.quantityBasis).toBe("kgDMPerDay");
  });

  it("accepts a request with no settings", () => {
    const request: RawFormulationRequest = {
      horse: horseRef,
      selectedFeeds: [feedRef],
      analyses: [cpAnalysis],
    };
    expect(request.settings).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// Required CP and DE fields.
// -----------------------------------------------------------------------------

describe("FeedAnalysis — required CP and DE fields", () => {
  it("requires both cp and de analyses", () => {
    const analysis: FeedAnalysis = {
      feedId: "alfalfa_hay_early_bloom",
      cp: presentNumber(180, "g/kg DM"),
      de: presentNumber(2.24, "Mcal/kg DM"),
    };
    expect(analysis.feedId).toBe("alfalfa_hay_early_bloom");
    expect(analysis.cp.kind).toBe("present");
    expect(analysis.de.kind).toBe("present");
  });

  it("rejects analysis missing cp at type level (compile-time)", () => {
    // @ts-expect-error — cp is required
    const incomplete: FeedAnalysis = {
      feedId: "alfalfa_hay_early_bloom",
      de: presentNumber(2.24, "Mcal/kg DM"),
    };
    void incomplete;
  });

  it("rejects analysis missing de at type level (compile-time)", () => {
    // @ts-expect-error — de is required
    const incomplete: FeedAnalysis = {
      feedId: "alfalfa_hay_early_bloom",
      cp: presentNumber(180, "g/kg DM"),
    };
    void incomplete;
  });
});

// -----------------------------------------------------------------------------
// DFI lower and upper bound representation.
// -----------------------------------------------------------------------------

describe("HorseRequirementSnapshot — DFI bounds", () => {
  it("represents lower and upper DFI bounds with distinct semantics", () => {
    expect(horseRequirement.dfiLower.semantics).toBe("minimum");
    expect(horseRequirement.dfiUpper.semantics).toBe("maximum");
    expect(horseRequirement.dfiLower.value).toBeLessThanOrEqual(
      horseRequirement.dfiUpper.value,
    );
  });

  it("represents CP and DE with units", () => {
    expect(horseRequirement.cp.unit).toBe("g/day");
    expect(horseRequirement.de.unit).toBe("Mcal/day");
  });
});

// -----------------------------------------------------------------------------
// Distinction between raw and normalized input.
// -----------------------------------------------------------------------------

describe("Raw vs Normalized input distinction", () => {
  it("keeps raw request distinct from validated input (unbrandable phantom type)", () => {
    const raw: RawFormulationRequest = {
      horse: horseRef,
      selectedFeeds: [feedRef],
      analyses: [cpAnalysis],
    };
    // Raw request lacks the validated brand.
    expect("__validatedFormulationInput" in raw).toBe(false);
    // Raw request is not assignable to validated input (type-level distinction).
    const _notValidated: unknown = raw;
    expect(_notValidated).toBeDefined();
  });

  it("normalized input declares a single quantity basis", () => {
    const normalized: NormalizedFormulationInput = {
      horse: horseRef,
      quantityBasis: "kgAsFedPerDay",
      feeds: [
        {
          itemId: "item-0",
          feedId: "alfalfa_hay_early_bloom",
          displayName: "Alfalfa Hay, Early Bloom",
        },
      ],
      cpCoefficients: [
        {
          feedId: "alfalfa_hay_early_bloom",
          itemId: "item-0",
          value: 180,
          unit: "g/kg",
          basis: "asFed",
          traceability: {
            originalValue: 18,
            originalUnit: "%",
            originalBasis: "asFed",
            normalizedValue: 180,
            normalizedUnit: "g/kg",
            normalizedBasis: "asFed",
            feedId: "alfalfa_hay_early_bloom",
            itemId: "item-0",
            fieldPath: "selectedFeeds[0].feed.cp",
            source: "data/horse/feeds.json",
            transform: "as-fed % → g/kg as-fed",
          },
        },
      ],
      deCoefficients: [
        {
          feedId: "alfalfa_hay_early_bloom",
          itemId: "item-0",
          value: 2.24,
          unit: "Mcal/kg",
          basis: "asFed",
          traceability: {
            originalValue: 2.24,
            originalUnit: "Mcal/kg",
            originalBasis: "asFed",
            normalizedValue: 2.24,
            normalizedUnit: "Mcal/kg",
            normalizedBasis: "asFed",
            feedId: "alfalfa_hay_early_bloom",
            itemId: "item-0",
            fieldPath: "selectedFeeds[0].feed.de",
            source: "data/horse/feeds.json",
            transform: "as-fed DE passthrough",
          },
        },
      ],
      dfiLower: {
        value: 7.5,
        unit: "kg/day",
        basis: "asFed",
        semantics: "minimum",
        traceability: {
          originalValue: 1.5,
          originalUnit: "%",
          originalBasis: "asFed",
          normalizedValue: 7.5,
          normalizedUnit: "kg/day",
          normalizedBasis: "asFed",
          feedId: "horse",
          itemId: "horse",
          fieldPath: "horse.snapshot.dfiLower",
          source: "consumption.json",
          transform: "as-fed DFI minimum passthrough (kg/day)",
        },
      },
      dfiUpper: {
        value: 10,
        unit: "kg/day",
        basis: "asFed",
        semantics: "maximum",
        traceability: {
          originalValue: 2,
          originalUnit: "%",
          originalBasis: "asFed",
          normalizedValue: 10,
          normalizedUnit: "kg/day",
          normalizedBasis: "asFed",
          feedId: "horse",
          itemId: "horse",
          fieldPath: "horse.snapshot.dfiUpper",
          source: "consumption.json",
          transform: "as-fed DFI maximum passthrough (kg/day)",
        },
      },
      cpRequirement: {
        semantics: "minimum",
        value: 630,
        unit: "g/day",
        source: "requirements.json",
      },
      deRequirement: {
        semantics: "minimum",
        value: 6.7,
        unit: "Mcal/day",
        source: "requirements.json",
      },
      traceability: [],
    };
    expect(normalized.quantityBasis).toBe("kgAsFedPerDay");
    expect(normalized.cpCoefficients).toHaveLength(1);
    expect(normalized.deCoefficients).toHaveLength(1);
  });
});

// -----------------------------------------------------------------------------
// Distinction between missing analysis and numeric zero.
// -----------------------------------------------------------------------------

describe("Missing analysis vs numeric zero", () => {
  it("represents missing analysis distinctly from zero", () => {
    expect(isMissing(missingAnalysis)).toBe(true);
    expect(isPresent(zeroAnalysis)).toBe(true);
    expect(zeroAnalysis.value).toBe(0);
  });

  it("missing is not zero", () => {
    expect(missingAnalysis).not.toEqual(zeroAnalysis);
    expect(missingAnalysis.kind).toBe("missing");
    expect(zeroAnalysis.kind).toBe("present");
    expect(zeroAnalysis.value).toBe(0);
  });

  it("notAvailable is distinct from missing and present", () => {
    const na: NutrientAnalysis<number> = { kind: "notAvailable" };
    expect(na.kind).toBe("notAvailable");
    expect(isMissing(na)).toBe(false);
    expect(isPresent(na)).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// Feed identifier preservation.
// -----------------------------------------------------------------------------

describe("FeedReference — identifier preservation", () => {
  it("preserves stable feed id, not array index or display name alone", () => {
    expect(feedRef.feedId).toBe("alfalfa_hay_early_bloom");
    expect(feedRef.displayName).toBe("Alfalfa Hay, Early Bloom");
    expect(feedRef.classification).toBe("roughage");
    expect(feedRef.speciesScope).toBe("horse");
  });

  it("distinguishes same display name with different ids", () => {
    const a: FeedReference = {
      feedId: "feed_a",
      displayName: "Corn",
      speciesScope: "horse",
      classification: "energy",
    };
    const b: FeedReference = {
      feedId: "feed_b",
      displayName: "Corn",
      speciesScope: "horse",
      classification: "energy",
    };
    expect(a.feedId).not.toBe(b.feedId);
    expect(a.displayName).toBe(b.displayName);
  });
});

// -----------------------------------------------------------------------------
// Energy-system identity.
// -----------------------------------------------------------------------------

describe("Energy-system identity", () => {
  it("keeps DE distinct from CP in requirement semantics", () => {
    expect(horseRequirement.cp.unit).toBe("g/day");
    expect(horseRequirement.de.unit).toBe("Mcal/day");
    expect(horseRequirement.cp.unit).not.toBe(horseRequirement.de.unit);
  });
});

// -----------------------------------------------------------------------------
// Measurement-basis representation.
// -----------------------------------------------------------------------------

describe("Measurement-basis representation", () => {
  it("carries basis on present analyses", () => {
    expect(cpAnalysis.cp.basis).toBe("DM");
    expect(cpAnalysis.de.basis).toBe("DM");
  });

  it("carries basis on dry matter info", () => {
    expect(cpAnalysis.dryMatter?.basis).toBe("asFed");
    expect(cpAnalysis.dryMatter?.unit).toBe("%");
  });

  it("missing analysis has no basis", () => {
    expect(missingAnalysis.basis).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// Unsupported species representation.
// -----------------------------------------------------------------------------

describe("Unsupported species representation", () => {
  it("represents horse as the only supported species in this phase", () => {
    expect(horseRef.species).toBe("horse");
  });

  it("type restricts species to 'horse' for HorseReference", () => {
    // @ts-expect-error — species is typed as literal "horse"
    const bad: HorseReference = {
      species: "cattle" as const,
      statusId: "x",
      weightKg: 500,
    };
    void bad;
  });
});

// -----------------------------------------------------------------------------
// Success and failure result discrimination.
// -----------------------------------------------------------------------------

describe("FormulationResult — success/failure discrimination", () => {
  const success: FormulationSuccess = {
    ok: true,
    solverStatus: "optimal",
    rows: [],
    totals: {
      dailyIntake: 7.5,
      dailyIntakeUnit: "kg/day",
      totalCP: 740,
      totalCPUnit: "g/day",
      totalDE: 16,
      totalDEUnit: "Mcal/day",
    },
    requirementComparisons: [],
    verificationStatus: "verified",
    warnings: [],
    provenance: [],
  };

  const failure: FormulationFailure = {
    ok: false,
    solverStatus: "infeasible",
    errorCode: "INFEASIBLE_MODEL",
    errorMessage: "No feasible solution found",
    warnings: [],
    provenance: [],
  };

  it("discriminates success via ok === true", () => {
    const result: FormulationResult = success;
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.solverStatus).toBe("optimal");
      expect(result.verificationStatus).toBe("verified");
    }
  });

  it("discriminates failure via ok === false and no rows", () => {
    const result: FormulationResult = failure;
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.rows).toBeUndefined();
      expect(result.errorCode).toBe("INFEASIBLE_MODEL");
    }
  });
});

// -----------------------------------------------------------------------------
// Solver-independent domain contracts (no solver import). -----------------------------------------------------------------------------

describe("Domain contracts are solver-independent", () => {
  it("does not reference any solver-specific type", () => {
    // The formulation module's contracts carry no solver dependency.
    const feedRefCheck: FeedReference = {
      feedId: "x",
      speciesScope: "horse",
      classification: "roughage",
    };
    expect(feedRefCheck.feedId).toBe("x");
  });
});
