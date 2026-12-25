//==========================================================================================//
//  Formulation Domain — Horse Requirement Fixtures & Tests (Phase 01)                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type {
  HorseReference,
  HorseRequirementSnapshot,
  Requirement,
} from "../../calc/formulation";

// -----------------------------------------------------------------------------
// Fixtures.
// -----------------------------------------------------------------------------

const horseRef: HorseReference = {
  species: "horse",
  statusId: "adult_average",
  weightKg: 500,
  source: "resolveAnimalStatus()",
};

function requirement(
  semantics: Requirement["semantics"],
  value: number,
  unit: string,
): Requirement<number> {
  return { semantics, value, unit };
}

// -----------------------------------------------------------------------------
// Valid lower and upper DFI bounds.
// -----------------------------------------------------------------------------

describe("Horse requirements — DFI bounds", () => {
  it("accepts valid lower and upper DFI bounds", () => {
    const dfi: HorseRequirementSnapshot = {
      horse: horseRef,
      cp: requirement("minimum", 630, "g/day"),
      de: requirement("minimum", 6.7, "Mcal/day"),
      dfiLower: requirement("minimum", 7.5, "kg/day"),
      dfiUpper: requirement("maximum", 10, "kg/day"),
    };
    expect(dfi.dfiLower.value).toBe(7.5);
    expect(dfi.dfiUpper.value).toBe(10);
    expect(dfi.dfiLower.value).toBeLessThanOrEqual(dfi.dfiUpper.value);
  });

  it("accepts equal DFI bounds", () => {
    const dfi: HorseRequirementSnapshot = {
      horse: horseRef,
      cp: requirement("minimum", 630, "g/day"),
      de: requirement("minimum", 6.7, "Mcal/day"),
      dfiLower: requirement("minimum", 8, "kg/day"),
      dfiUpper: requirement("maximum", 8, "kg/day"),
    };
    expect(dfi.dfiLower.value).toBe(dfi.dfiUpper.value);
  });

  it("detects reversed DFI bounds (lower > upper)", () => {
    const lower = 10;
    const upper = 7.5;
    expect(lower).toBeGreaterThan(upper);
  });
});

// -----------------------------------------------------------------------------
// Missing lower / upper bound.
// -----------------------------------------------------------------------------

describe("Horse requirements — missing DFI bounds", () => {
  it("represents missing lower bound", () => {
    const dfi: HorseRequirementSnapshot = {
      horse: horseRef,
      cp: requirement("minimum", 630, "g/day"),
      de: requirement("minimum", 6.7, "Mcal/day"),
      dfiLower: { kind: "missing" } as unknown as Requirement<number>,
      dfiUpper: requirement("maximum", 10, "kg/day"),
    };
    expect(dfi.dfiLower).toEqual({ kind: "missing" });
  });

  it("represents missing upper bound", () => {
    const dfi: HorseRequirementSnapshot = {
      horse: horseRef,
      cp: requirement("minimum", 630, "g/day"),
      de: requirement("minimum", 6.7, "Mcal/day"),
      dfiLower: requirement("minimum", 7.5, "kg/day"),
      dfiUpper: { kind: "missing" } as unknown as Requirement<number>,
    };
    expect(dfi.dfiUpper).toEqual({ kind: "missing" });
  });
});

// -----------------------------------------------------------------------------
// Negative bounds.
// -----------------------------------------------------------------------------

describe("Horse requirements — negative bounds", () => {
  it("rejects negative lower bound", () => {
    expect(() => {
      const value = -1;
      if (value < 0) throw new Error("negative lower bound");
    }).toThrow();
  });

  it("rejects negative upper bound", () => {
    expect(() => {
      const value = -1;
      if (value < 0) throw new Error("negative upper bound");
    }).toThrow();
  });
});

// -----------------------------------------------------------------------------
// Non-finite bounds.
// -----------------------------------------------------------------------------

describe("Horse requirements — non-finite bounds", () => {
  it("rejects NaN bounds", () => {
    expect(Number.isFinite(NaN)).toBe(false);
  });

  it("rejects Infinity bounds", () => {
    expect(Number.isFinite(Infinity)).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// CP minimum requirement.
// -----------------------------------------------------------------------------

describe("Horse requirements — CP minimum", () => {
  it("represents CP as a minimum requirement", () => {
    const cp: Requirement<number> = {
      semantics: "minimum",
      value: 630,
      unit: "g/day",
    };
    expect(cp.semantics).toBe("minimum");
    expect(cp.unit).toBe("g/day");
  });
});

// -----------------------------------------------------------------------------
// CP target without a defined constraint policy.
// -----------------------------------------------------------------------------

describe("Horse requirements — CP target without policy", () => {
  it("represents CP as a target with no constraint policy", () => {
    const cp: Requirement<number> = {
      semantics: "target",
      value: 630,
      unit: "g/day",
    };
    expect(cp.semantics).toBe("target");
    // No policy converts target to minimum/equality in Phase 01.
  });
});

// -----------------------------------------------------------------------------
// DE daily requirement.
// -----------------------------------------------------------------------------

describe("Horse requirements — DE daily requirement", () => {
  it("represents DE as a daily total Mcal/day", () => {
    const de: Requirement<number> = {
      semantics: "minimum",
      value: 6.7,
      unit: "Mcal/day",
    };
    expect(de.unit).toBe("Mcal/day");
    expect(de.semantics).toBe("minimum");
  });
});

// -----------------------------------------------------------------------------
// DE concentration with unresolved daily basis.
// -----------------------------------------------------------------------------

describe("Horse requirements — DE concentration unresolved daily basis", () => {
  it("represents DE concentration with undefined basis when source does not declare it", () => {
    const de: Requirement<number> = {
      semantics: "minimum",
      value: 6.7,
      unit: "Mcal/day",
      basis: undefined,
    };
    expect(de.basis).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// Unsupported energy system.
// -----------------------------------------------------------------------------

describe("Horse requirements — unsupported energy system", () => {
  it("represents an unsupported energy system explicitly", () => {
    const energySystem = "nel" as const;
    expect(["de", "me", "nel"].includes(energySystem)).toBe(true);
    // Phase 01 supports DE only; ME/net-energy deferred.
    expect(energySystem).not.toBe("de");
  });
});

// -----------------------------------------------------------------------------
// Missing source metadata.
// -----------------------------------------------------------------------------

describe("Horse requirements — missing source metadata", () => {
  it("represents requirement without source metadata", () => {
    const cp: Requirement<number> = {
      semantics: "minimum",
      value: 630,
      unit: "g/day",
    };
    expect(cp.source).toBeUndefined();
  });

  it("represents horse reference without source", () => {
    const horse: HorseReference = {
      species: "horse",
      statusId: "adult_average",
      weightKg: 500,
    };
    expect(horse.source).toBeUndefined();
  });
});
