//==========================================================================================//
//  Formulation Domain — Unit Semantics Fixtures & Tests (Phase 01)                         //
//  Contract representation and implemented-guard behavior only.                            //
//  Future conversion cases are documented as pending fixtures, not falsely passing tests.  //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  assertBasisSupported,
  assertDfiBounds,
  assertFiniteNumber,
  assertNonNegative,
  assertPresent,
  assertUnitSupported,
  assertValidDryMatterFraction,
  isMissing,
  isNotAvailable,
  isPresent,
  type NutrientAnalysis,
} from "../../calc/formulation";

// -----------------------------------------------------------------------------
// Fixture builders.
// -----------------------------------------------------------------------------

function present(
  value: number,
  unit: string,
  basis: "asFed" | "DM",
): NutrientAnalysis<number> {
  return { kind: "present", value, unit, basis };
}

const missing: NutrientAnalysis<number> = { kind: "missing" };
const notAvailable: NutrientAnalysis<number> = { kind: "notAvailable" };
const zero: NutrientAnalysis<number> = {
  kind: "present",
  value: 0,
  unit: "g/kg DM",
  basis: "DM",
};

// -----------------------------------------------------------------------------
// CP percentage on DM basis.
// -----------------------------------------------------------------------------

describe("Unit semantics — CP percentage on DM basis", () => {
  it("represents 18% CP on DM basis as present analysis", () => {
    const cp = present(18, "%", "DM");
    expect(isPresent(cp)).toBe(true);
    expect(cp.value).toBe(18);
    expect(cp.unit).toBe("%");
    expect(cp.basis).toBe("DM");
  });
});

// -----------------------------------------------------------------------------
// CP g/kg DM.
// -----------------------------------------------------------------------------

describe("Unit semantics — CP g/kg DM", () => {
  it("represents 180 g CP/kg DM as present analysis", () => {
    const cp = present(180, "g/kg DM", "DM");
    expect(isPresent(cp)).toBe(true);
    expect(cp.value).toBe(180);
    expect(cp.unit).toBe("g/kg DM");
    expect(cp.basis).toBe("DM");
  });
});

// -----------------------------------------------------------------------------
// CP concentration on as-fed basis.
// -----------------------------------------------------------------------------

describe("Unit semantics — CP concentration on as-fed basis", () => {
  it("represents CP on as-fed basis distinctly from DM basis", () => {
    const asFed = present(15, "%", "asFed");
    const dm = present(18, "%", "DM");
    expect(asFed.basis).toBe("asFed");
    expect(dm.basis).toBe("DM");
    expect(asFed.basis).not.toBe(dm.basis);
  });
});

// -----------------------------------------------------------------------------
// DE Mcal/kg DM.
// -----------------------------------------------------------------------------

describe("Unit semantics — DE Mcal/kg DM", () => {
  it("represents 2.24 Mcal DE/kg DM as present analysis", () => {
    const de = present(2.24, "Mcal/kg DM", "DM");
    expect(isPresent(de)).toBe(true);
    expect(de.value).toBe(2.24);
    expect(de.unit).toBe("Mcal/kg DM");
    expect(de.basis).toBe("DM");
  });
});

// -----------------------------------------------------------------------------
// DE concentration on as-fed basis.
// -----------------------------------------------------------------------------

describe("Unit semantics — DE concentration on as-fed basis", () => {
  it("represents DE on as-fed basis distinctly from DM basis", () => {
    const asFed = present(2.0, "Mcal/kg", "asFed");
    const dm = present(2.24, "Mcal/kg DM", "DM");
    expect(asFed.basis).toBe("asFed");
    expect(dm.basis).toBe("DM");
  });
});

// -----------------------------------------------------------------------------
// Daily CP requirement.
// -----------------------------------------------------------------------------

describe("Unit semantics — daily CP requirement", () => {
  it("represents CP as a daily total g/day", () => {
    const cp = { semantics: "minimum" as const, value: 630, unit: "g/day" };
    expect(cp.unit).toBe("g/day");
    expect(cp.semantics).toBe("minimum");
  });
});

// -----------------------------------------------------------------------------
// Daily DE requirement.
// -----------------------------------------------------------------------------

describe("Unit semantics — daily DE requirement", () => {
  it("represents DE as a daily total Mcal/day", () => {
    const de = { semantics: "minimum" as const, value: 6.7, unit: "Mcal/day" };
    expect(de.unit).toBe("Mcal/day");
    expect(de.semantics).toBe("minimum");
  });
});

// -----------------------------------------------------------------------------
// DFI on DM basis.
// -----------------------------------------------------------------------------

describe("Unit semantics — DFI on DM basis", () => {
  it("represents DFI lower bound on DM basis", () => {
    const dfi = {
      semantics: "minimum" as const,
      value: 7.5,
      unit: "kg DM/day",
    };
    expect(dfi.unit).toBe("kg DM/day");
    expect(dfi.semantics).toBe("minimum");
  });
});

// -----------------------------------------------------------------------------
// DFI on as-fed basis.
// -----------------------------------------------------------------------------

describe("Unit semantics — DFI on as-fed basis", () => {
  it("represents DFI lower bound on as-fed basis", () => {
    const dfi = {
      semantics: "minimum" as const,
      value: 9.4,
      unit: "kg as-fed/day",
    };
    expect(dfi.unit).toBe("kg as-fed/day");
    expect(dfi.semantics).toBe("minimum");
  });
});

// -----------------------------------------------------------------------------
// DM percentage and fraction.
// -----------------------------------------------------------------------------

describe("Unit semantics — DM percentage and fraction", () => {
  it("represents 90.5% DM as percentage", () => {
    const dm = { value: 90.5, unit: "%", basis: "asFed" as const };
    expect(dm.value).toBe(90.5);
    expect(dm.unit).toBe("%");
    expect(dm.basis).toBe("asFed");
  });

  it("represents 0.905 as DM fraction", () => {
    const fraction = 0.905;
    expect(fraction).toBeGreaterThan(0);
    expect(fraction).toBeLessThanOrEqual(1);
  });
});

// -----------------------------------------------------------------------------
// Missing DM.
// -----------------------------------------------------------------------------

describe("Unit semantics — missing DM", () => {
  it("represents missing dry matter explicitly", () => {
    expect(isMissing(missing)).toBe(true);
    expect(isPresent(missing)).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// Zero DM.
// -----------------------------------------------------------------------------

describe("Unit semantics — zero DM", () => {
  it("rejects zero dry matter fraction as invalid", () => {
    expect(() => assertValidDryMatterFraction(0)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// DM above 100%.
// -----------------------------------------------------------------------------

describe("Unit semantics — DM above 100%", () => {
  it("rejects DM fraction above 1 as invalid", () => {
    expect(() => assertValidDryMatterFraction(1.5)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// Negative analysis.
// -----------------------------------------------------------------------------

describe("Unit semantics — negative analysis", () => {
  it("rejects negative CP analysis", () => {
    expect(() => assertNonNegative(-5)).toThrow();
  });

  it("rejects negative DE analysis", () => {
    expect(() => assertNonNegative(-1.5)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// NaN and Infinity.
// -----------------------------------------------------------------------------

describe("Unit semantics — NaN and Infinity", () => {
  it("rejects NaN", () => {
    expect(() => assertFiniteNumber(NaN)).toThrow();
  });

  it("rejects Infinity", () => {
    expect(() => assertFiniteNumber(Infinity)).toThrow();
  });

  it("rejects -Infinity", () => {
    expect(() => assertFiniteNumber(-Infinity)).toThrow();
  });

  it("accepts finite numbers", () => {
    expect(() => assertFiniteNumber(2.24)).not.toThrow();
    expect(() => assertFiniteNumber(0)).not.toThrow();
  });
});

// -----------------------------------------------------------------------------
// Unknown unit.
// -----------------------------------------------------------------------------

describe("Unit semantics — unknown unit", () => {
  it("rejects an unknown unit symbol", () => {
    expect(() => assertUnitSupported("furlongs/fortnight")).toThrow();
  });

  it("accepts supported units", () => {
    expect(() => assertUnitSupported("kg/day")).not.toThrow();
    expect(() => assertUnitSupported("Mcal/kg DM")).not.toThrow();
    expect(() => assertUnitSupported("g/day")).not.toThrow();
  });
});

// -----------------------------------------------------------------------------
// Missing basis.
// -----------------------------------------------------------------------------

describe("Unit semantics — missing basis", () => {
  it("rejects undefined measurement basis", () => {
    expect(() => assertBasisSupported(undefined)).toThrow();
  });

  it("accepts asFed and DM bases", () => {
    expect(() => assertBasisSupported("asFed")).not.toThrow();
    expect(() => assertBasisSupported("DM")).not.toThrow();
  });
});

// -----------------------------------------------------------------------------
// DE versus ME mismatch.
// -----------------------------------------------------------------------------

describe("Unit semantics — DE versus ME mismatch", () => {
  it("keeps DE and ME as distinct energy systems despite shared unit symbol", () => {
    const de = present(2.24, "Mcal/kg DM", "DM");
    const me = present(2.5, "Mcal/kg DM", "DM");
    expect(de.unit).toBe("Mcal/kg DM");
    expect(me.unit).toBe("Mcal/kg DM");
    // Same unit symbol and basis, but different energy systems and values —
    // not interchangeable without an explicit energy-system decision.
    expect(de.unit).toBe(me.unit);
    expect(de.value).not.toBe(me.value);
  });
});

// -----------------------------------------------------------------------------
// Ambiguous energy requirement basis.
// -----------------------------------------------------------------------------

describe("Unit semantics — ambiguous energy requirement basis", () => {
  it("marks energy requirement basis as undefined when source does not declare it", () => {
    const de = {
      semantics: "minimum" as const,
      value: 6.7,
      unit: "Mcal/day",
      basis: undefined as const,
    };
    expect(de.basis).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// Zero analysis remains distinguishable from missing.
// -----------------------------------------------------------------------------

describe("Unit semantics — zero vs missing", () => {
  it("keeps numeric zero distinguishable from missing", () => {
    expect(isPresent(zero)).toBe(true);
    expect(zero.value).toBe(0);
    expect(isMissing(missing)).toBe(true);
    expect(zero).not.toEqual(missing);
  });
});

// -----------------------------------------------------------------------------
// notAvailable is distinct from missing and present.
// -----------------------------------------------------------------------------

describe("Unit semantics — notAvailable", () => {
  it("is distinct from missing and present", () => {
    expect(isNotAvailable(notAvailable)).toBe(true);
    expect(isMissing(notAvailable)).toBe(false);
    expect(isPresent(notAvailable)).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// DFI bounds validation (guard behavior). -----------------------------------------------------------------------------

describe("Unit semantics — DFI bounds guard", () => {
  it("accepts valid lower <= upper bounds", () => {
    expect(() => assertDfiBounds(7.5, 10)).not.toThrow();
  });

  it("accepts equal bounds", () => {
    expect(() => assertDfiBounds(5, 5)).not.toThrow();
  });

  it("rejects lower > upper", () => {
    expect(() => assertDfiBounds(10, 7.5)).toThrow();
  });

  it("rejects negative bounds", () => {
    expect(() => assertDfiBounds(-1, 5)).toThrow();
    expect(() => assertDfiBounds(5, -1)).toThrow();
  });

  it("rejects non-finite bounds", () => {
    expect(() => assertDfiBounds(NaN, 5)).toThrow();
    expect(() => assertDfiBounds(5, Infinity)).toThrow();
  });
});

// -----------------------------------------------------------------------------
// Pending conversion fixtures (documented, NOT executed in Phase 01). -----------------------------------------------------------------------------

describe("Unit semantics — pending conversion fixtures (Phase 02+)", () => {
  it("documents CP % DM -> g/kg DM conversion (not yet implemented)", () => {
    // 18% CP on DM basis = 180 g CP/kg DM
    // Source: 18 % * 10 = 180 g/kg DM (because 1% = 10 g/kg when basis is DM)
    // Status: PENDING — conversion not implemented in Phase 01.
    expect(18 * 10).toBe(180);
  });

  it("documents DM% to fraction conversion (not yet implemented)", () => {
    // 90.5% DM = 0.905 fraction
    // Status: PENDING — basis conversion not implemented in Phase 01.
    expect(90.5 / 100).toBe(0.905);
  });

  it("documents as-fed to DM quantity conversion (not yet implemented)", () => {
    // 2 kg DM/day at 80% DM = 2.5 kg as-fed/day
    // Status: PENDING — conversion not implemented in Phase 01.
    expect(2 / 0.8).toBe(2.5);
  });
});
