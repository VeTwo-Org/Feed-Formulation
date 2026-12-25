//==========================================================================================//
//  Formulation Domain — Error Taxonomy & Guard Tests (Phase 01)                            //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  FormulationError,
  FormulationErrorCode,
  fatalError,
  warningError,
  type ErrorSeverity,
  type FormulationErrorEntry,
} from "../../calc/formulation";
import {
  assertBasisSupported,
  assertDfiBounds,
  assertFiniteNumber,
  assertNonNegative,
  assertPresent,
  assertUnitSupported,
  assertValidDryMatterFraction,
  isMissing,
  isPresent,
  type NutrientAnalysis,
} from "../../calc/formulation";

// -----------------------------------------------------------------------------
// Error codes and entries.
// -----------------------------------------------------------------------------

describe("Error taxonomy — codes", () => {
  it("exposes stable error codes for all required categories", () => {
    expect(FormulationErrorCode.MISSING_ANIMAL_CONTEXT).toBe(
      "MISSING_ANIMAL_CONTEXT",
    );
    expect(FormulationErrorCode.UNSUPPORTED_SPECIES).toBe(
      "UNSUPPORTED_SPECIES",
    );
    expect(FormulationErrorCode.MISSING_CP_REQUIREMENT).toBe(
      "MISSING_CP_REQUIREMENT",
    );
    expect(FormulationErrorCode.MISSING_DE_REQUIREMENT).toBe(
      "MISSING_DE_REQUIREMENT",
    );
    expect(FormulationErrorCode.MISSING_DFI_LOWER).toBe("MISSING_DFI_LOWER");
    expect(FormulationErrorCode.MISSING_DFI_UPPER).toBe("MISSING_DFI_UPPER");
    expect(FormulationErrorCode.DFI_LOWER_GT_UPPER).toBe("DFI_LOWER_GT_UPPER");
    expect(FormulationErrorCode.EMPTY_FEED_LIST).toBe("EMPTY_FEED_LIST");
    expect(FormulationErrorCode.UNKNOWN_FEED_ID).toBe("UNKNOWN_FEED_ID");
    expect(FormulationErrorCode.DUPLICATE_FEED_ID).toBe("DUPLICATE_FEED_ID");
    expect(FormulationErrorCode.MISSING_CLASSIFICATION).toBe(
      "MISSING_CLASSIFICATION",
    );
    expect(FormulationErrorCode.MISSING_CP_ANALYSIS).toBe(
      "MISSING_CP_ANALYSIS",
    );
    expect(FormulationErrorCode.MISSING_DE_ANALYSIS).toBe(
      "MISSING_DE_ANALYSIS",
    );
    expect(FormulationErrorCode.MISSING_DRY_MATTER).toBe("MISSING_DRY_MATTER");
    expect(FormulationErrorCode.UNKNOWN_UNIT).toBe("UNKNOWN_UNIT");
    expect(FormulationErrorCode.UNSUPPORTED_MEASUREMENT_BASIS).toBe(
      "UNSUPPORTED_MEASUREMENT_BASIS",
    );
    expect(FormulationErrorCode.INCOMPATIBLE_UNIT_CONVERSION).toBe(
      "INCOMPATIBLE_UNIT_CONVERSION",
    );
    expect(FormulationErrorCode.NON_FINITE_NUMERIC_VALUE).toBe(
      "NON_FINITE_NUMERIC_VALUE",
    );
    expect(FormulationErrorCode.NEGATIVE_QUANTITY_OR_ANALYSIS).toBe(
      "NEGATIVE_QUANTITY_OR_ANALYSIS",
    );
    expect(FormulationErrorCode.INVALID_DRY_MATTER_FRACTION).toBe(
      "INVALID_DRY_MATTER_FRACTION",
    );
    expect(FormulationErrorCode.ENERGY_SYSTEM_MISMATCH).toBe(
      "ENERGY_SYSTEM_MISMATCH",
    );
    expect(FormulationErrorCode.AMBIGUOUS_REQUIREMENT_SEMANTICS).toBe(
      "AMBIGUOUS_REQUIREMENT_SEMANTICS",
    );
    expect(FormulationErrorCode.UNSUPPORTED_CAPABILITY).toBe(
      "UNSUPPORTED_CAPABILITY",
    );
  });
});

describe("Error taxonomy — fatal error entry", () => {
  it("builds a fatal error with all fields", () => {
    const entry: FormulationErrorEntry = fatalError(
      FormulationErrorCode.MISSING_CP_REQUIREMENT,
      "CP requirement is missing for horse adult_average",
      {
        animalId: "horse:adult_average:500kg",
        fieldPath: "horse.requirements.cp",
        source: { file: "data/horse/requirements.json", field: "cp" },
      },
    );
    expect(entry.code).toBe(FormulationErrorCode.MISSING_CP_REQUIREMENT);
    expect(entry.severity).toBe("fatal");
    expect(entry.blocksProgression).toBe(true);
    expect(entry.animalId).toBe("horse:adult_average:500kg");
    expect(entry.fieldPath).toBe("horse.requirements.cp");
    expect(entry.message).toContain("CP requirement");
    expect(entry.source?.file).toBe("data/horse/requirements.json");
  });
});

describe("Error taxonomy — warning error entry", () => {
  it("builds a non-blocking warning", () => {
    const entry: FormulationErrorEntry = warningError(
      FormulationErrorCode.UNSUPPORTED_CAPABILITY,
      "Multi-objective optimization is not supported in this phase",
      { feedId: "alfalfa_hay_early_bloom" },
    );
    expect(entry.severity).toBe("warning");
    expect(entry.blocksProgression).toBe(false);
    expect(entry.feedId).toBe("alfalfa_hay_early_bloom");
  });
});

describe("Error taxonomy — FormulationError class", () => {
  it("carries code, severity, field path, and blocksProgression", () => {
    const entry = fatalError(
      FormulationErrorCode.UNKNOWN_FEED_ID,
      "Feed id not found in catalog",
      { feedId: "bogus_feed", fieldPath: "selectedFeeds[2].feedId" },
    );
    const error = new FormulationError(entry);
    expect(error.code).toBe(FormulationErrorCode.UNKNOWN_FEED_ID);
    expect(error.severity).toBe("fatal");
    expect(error.feedId).toBe("bogus_feed");
    expect(error.fieldPath).toBe("selectedFeeds[2].feedId");
    expect(error.blocksProgression).toBe(true);
    expect(error.message).toBe("Feed id not found in catalog");
    expect(error.name).toBe("FormulationError");
  });
});

// -----------------------------------------------------------------------------
// Guards — assertPresent.
// -----------------------------------------------------------------------------

describe("Guards — assertPresent", () => {
  it("passes for present analysis", () => {
    const a: NutrientAnalysis<number> = {
      kind: "present",
      value: 5,
      unit: "g/kg DM",
      basis: "DM",
    };
    expect(() => assertPresent(a)).not.toThrow();
  });

  it("throws for missing analysis", () => {
    const a: NutrientAnalysis<number> = { kind: "missing" };
    expect(() => assertPresent(a)).toThrow(FormulationError);
  });

  it("throws for notAvailable analysis", () => {
    const a: NutrientAnalysis<number> = { kind: "notAvailable" };
    expect(() => assertPresent(a)).toThrow(FormulationError);
  });
});

// -----------------------------------------------------------------------------
// Guards — assertFiniteNumber.
// -----------------------------------------------------------------------------

describe("Guards — assertFiniteNumber", () => {
  it("passes for finite numbers", () => {
    expect(() => assertFiniteNumber(2.24)).not.toThrow();
    expect(() => assertFiniteNumber(0)).not.toThrow();
  });

  it("throws for NaN, Infinity, -Infinity, non-numbers", () => {
    expect(() => assertFiniteNumber(NaN)).toThrow();
    expect(() => assertFiniteNumber(Infinity)).toThrow();
    expect(() => assertFiniteNumber(-Infinity)).toThrow();
    expect(() => assertFiniteNumber("5" as unknown as number)).toThrow();
    expect(() => assertFiniteNumber(undefined as unknown as number)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// Guards — assertNonNegative.
// -----------------------------------------------------------------------------

describe("Guards — assertNonNegative", () => {
  it("passes for zero and positive numbers", () => {
    expect(() => assertNonNegative(0)).not.toThrow();
    expect(() => assertNonNegative(5)).not.toThrow();
  });

  it("throws for negative numbers", () => {
    expect(() => assertNonNegative(-1)).toThrow();
    expect(() => assertNonNegative(-0.5)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// Guards — assertValidDryMatterFraction.
// -----------------------------------------------------------------------------

describe("Guards — assertValidDryMatterFraction", () => {
  it("passes for fractions in (0, 1]", () => {
    expect(() => assertValidDryMatterFraction(0.905)).not.toThrow();
    expect(() => assertValidDryMatterFraction(1)).not.toThrow();
  });

  it("throws for 0, negative, and >1 fractions", () => {
    expect(() => assertValidDryMatterFraction(0)).toThrow();
    expect(() => assertValidDryMatterFraction(-0.1)).toThrow();
    expect(() => assertValidDryMatterFraction(1.5)).toThrow();
  });

  it("throws for non-finite fractions", () => {
    expect(() => assertValidDryMatterFraction(NaN)).toThrow();
    expect(() => assertValidDryMatterFraction(Infinity)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// Guards — assertUnitSupported / assertBasisSupported.
// -----------------------------------------------------------------------------

describe("Guards — assertUnitSupported and assertBasisSupported", () => {
  it("accepts supported units and rejects unknown units", () => {
    expect(() => assertUnitSupported("kg/day")).not.toThrow();
    expect(() => assertUnitSupported("Mcal/kg DM")).not.toThrow();
    expect(() => assertUnitSupported("g/day")).not.toThrow();
    expect(() => assertUnitSupported("furlongs")).toThrow();
  });

  it("accepts asFed/DM bases and rejects undefined", () => {
    expect(() => assertBasisSupported("asFed")).not.toThrow();
    expect(() => assertBasisSupported("DM")).not.toThrow();
    expect(() => assertBasisSupported(undefined)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// Guards — assertDfiBounds.
// -----------------------------------------------------------------------------

describe("Guards — assertDfiBounds", () => {
  it("passes for valid lower <= upper bounds", () => {
    expect(() => assertDfiBounds(7.5, 10)).not.toThrow();
    expect(() => assertDfiBounds(5, 5)).not.toThrow();
  });

  it("throws for reversed, negative, or non-finite bounds", () => {
    expect(() => assertDfiBounds(10, 7.5)).toThrow();
    expect(() => assertDfiBounds(-1, 5)).toThrow();
    expect(() => assertDfiBounds(5, -1)).toThrow();
    expect(() => assertDfiBounds(NaN, 5)).toThrow();
    expect(() => assertDfiBounds(5, Infinity)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// isMissing / isPresent guards.
// -----------------------------------------------------------------------------

describe("Guards — isMissing / isPresent", () => {
  it("narrows missing and present analyses", () => {
    const missing: NutrientAnalysis<number> = { kind: "missing" };
    const present: NutrientAnalysis<number> = {
      kind: "present",
      value: 5,
      unit: "g",
      basis: "DM",
    };
    expect(isMissing(missing)).toBe(true);
    expect(isPresent(present)).toBe(true);
    expect(isMissing(present)).toBe(false);
    expect(isPresent(missing)).toBe(false);
  });
});
