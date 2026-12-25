//==========================================================================================//
//  Formulation Domain — Phase 03 Pure Helper Tests                                        //
//  classifyRequirement, selectRequirement, adaptRequirementEntry, adaptRequirements.       //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type { NutrientRequirementEntry } from "../../../calc/requirements";
import {
  adaptRequirementEntry,
  adaptRequirements,
  classifyRequirement,
  selectRequirement,
  validateDfiBounds,
} from "../../../calc/formulation/horseRequirements";
import {
  failureOutput,
  outputWithRequirements,
  realRequirementsMap,
  cloneEntry,
} from "./helpers";

// -----------------------------------------------------------------------------
// classifyRequirement
// -----------------------------------------------------------------------------

describe("classifyRequirement", () => {
  it("defaults real CP/DE to minimum with Q2 evidence", () => {
    const classified = classifyRequirement(undefined, "cp");
    expect(classified.semantics).toBe("minimum");
    expect(classified.evidence).toContain("Q2");
  });

  it("defaults synthetic undefined semantics to minimum with synthetic evidence", () => {
    const classified = classifyRequirement(undefined, "de", {
      synthetic: true,
    });
    expect(classified.semantics).toBe("minimum");
    expect(classified.evidence).toContain("Synthetic fixture");
  });

  it.each(["minimum", "maximum", "range", "target"] as const)(
    "preserves the %s semantics",
    (semantics) => {
      expect(classifyRequirement(semantics, "cp").semantics).toBe(semantics);
    },
  );

  it("resolves unknown strings to unresolved instead of guessing", () => {
    const classified = classifyRequirement("eqal", "cp");
    expect(classified.semantics).toBe("unresolved");
    expect(classified.evidence).toContain("Unrecognized semantics");
  });
});

// -----------------------------------------------------------------------------
// selectRequirement
// -----------------------------------------------------------------------------

describe("selectRequirement", () => {
  it("selects the exact cp/de key", () => {
    const map = realRequirementsMap();
    const selection = selectRequirement(map, "cp");
    expect(selection.ok).toBe(true);
    if (selection.ok) expect(selection.entry.key).toBe("cp");
  });

  it("uses a unique identity match with a non-blocking note", () => {
    const base = realRequirementsMap();
    const cp = base.get("cp")!;
    const map = new Map([...base].filter(([k]) => k !== "cp"));
    map.set("protein", cloneEntry(cp, { key: "protein" }));

    const selection = selectRequirement(map, "cp");
    expect(selection.ok).toBe(true);
    if (selection.ok) {
      expect(selection.entry.key).toBe("protein");
      expect(selection.note?.code).toBe("NON_CANONICAL_REQUIREMENT_KEY");
      expect(selection.note?.severity).toBe("warning");
      expect(selection.note?.blocksProgression).toBe(false);
    }
  });

  it("reports ambiguity when multiple identity matches exist", () => {
    const base = realRequirementsMap();
    const cp = base.get("cp")!;
    const map = new Map<string, NutrientRequirementEntry>([
      ...[...base].filter(([k]) => k !== "cp"),
      ["cp_1", cloneEntry(cp, { key: "cp_1" })],
      ["cp_2", cloneEntry(cp, { key: "cp_2" })],
    ]);

    const selection = selectRequirement(map, "cp");
    expect(selection.ok).toBe(false);
    if (!selection.ok)
      expect(selection.diagnostic.code).toBe("AMBIGUOUS_REQUIREMENT_SELECTION");
  });

  it("reports missing CP/DE with the stable codes", () => {
    const map = realRequirementsMap();
    const missingCp = selectRequirement(
      new Map([...map].filter(([k]) => k !== "cp")),
      "cp",
    );
    expect(missingCp.ok).toBe(false);
    if (!missingCp.ok)
      expect(missingCp.diagnostic.code).toBe("MISSING_CP_REQUIREMENT");

    const missingDe = selectRequirement(
      new Map([...map].filter(([k]) => k !== "de")),
      "de",
    );
    expect(missingDe.ok).toBe(false);
    if (!missingDe.ok)
      expect(missingDe.diagnostic.code).toBe("MISSING_DE_REQUIREMENT");
  });
});

// -----------------------------------------------------------------------------
// adaptRequirementEntry
// -----------------------------------------------------------------------------

describe("adaptRequirementEntry", () => {
  it("uses the source daily total and preserves reported values", () => {
    const entry = realRequirementsMap().get("cp")!;
    const adapted = adaptRequirementEntry(entry, "cp", { sourceLabel: "test" });
    expect("observation" in adapted).toBe(true);
    if ("observation" in adapted) {
      expect(adapted.observation.value).toBe(630);
      expect(adapted.observation.unit).toBe("g/day");
      expect(adapted.observation.reportedValue).toBe(0.63);
      expect(adapted.observation.reportedUnit).toBe("kg");
      expect(adapted.observation.sourceValue).toBe(630);
      expect(adapted.observation.sourceUnit).toBe("g");
    }
  });

  it("falls back to a reported daily-total unit when source fields are absent", () => {
    const de = realRequirementsMap().get("de")!;
    const adapted = adaptRequirementEntry(
      cloneEntry(de, {
        sourceValue: undefined,
        sourceUnit: undefined,
        value: 16.7,
        unit: "Mcal/day",
      }),
      "de",
      { sourceLabel: "test" },
    );
    expect("observation" in adapted).toBe(true);
    if ("observation" in adapted) {
      expect(adapted.observation.value).toBe(16.7);
      expect(adapted.observation.unit).toBe("Mcal/day");
      expect(adapted.observation.timeBasis).toBe("dailyTotal");
    }
  });

  it("rejects a concentration source unit", () => {
    const cp = realRequirementsMap().get("cp")!;
    const adapted = adaptRequirementEntry(
      cloneEntry(cp, {
        sourceValue: 18,
        sourceUnit: "g/kg",
        value: 18,
        unit: "g/kg",
      }),
      "cp",
      { sourceLabel: "test" },
    );
    expect("diagnostic" in adapted).toBe(true);
    if ("diagnostic" in adapted) {
      expect(adapted.diagnostic.code).toBe("INCOMPATIBLE_UNIT_CONVERSION");
    }
  });

  it("rejects a non-daily reported unit when no source is declared", () => {
    const cp = realRequirementsMap().get("cp")!;
    const adapted = adaptRequirementEntry(
      cloneEntry(cp, {
        sourceValue: undefined,
        sourceUnit: undefined,
        value: 18,
        unit: "g/kg",
      }),
      "cp",
      { sourceLabel: "test" },
    );
    expect("diagnostic" in adapted).toBe(true);
    if ("diagnostic" in adapted) {
      expect(adapted.diagnostic.code).toBe("UNRESOLVED_MEASUREMENT_BASIS");
    }
  });

  it("rejects negative/non-finite source values", () => {
    const cp = realRequirementsMap().get("cp")!;
    for (const sourceValue of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const adapted = adaptRequirementEntry(
        cloneEntry(cp, { sourceValue, value: sourceValue }),
        "cp",
        { sourceLabel: "test" },
      );
      expect("diagnostic" in adapted).toBe(true);
      if ("diagnostic" in adapted) {
        expect(adapted.diagnostic.code).toBe("NON_FINITE_NUMERIC_VALUE");
      }
    }
  });

  it("applies a synthetic semantics override", () => {
    const cp = realRequirementsMap().get("cp")!;
    const adapted = adaptRequirementEntry(cp, "cp", {
      semanticsOverride: "target",
      sourceLabel: "synthetic",
    });
    expect("observation" in adapted).toBe(true);
    if ("observation" in adapted) {
      expect(adapted.observation.semantics).toBe("target");
      expect(adapted.observation.semanticEvidence).toContain(
        "Synthetic fixture",
      );
    }
  });

  it("rejects an unrecognized semantics override", () => {
    const cp = realRequirementsMap().get("cp")!;
    const adapted = adaptRequirementEntry(cp, "cp", {
      semanticsOverride: "bogus" as never,
      sourceLabel: "synthetic",
    });
    expect("diagnostic" in adapted).toBe(true);
    if ("diagnostic" in adapted) {
      expect(adapted.diagnostic.code).toBe("UNKNOWN_REQUIREMENT_SEMANTICS");
    }
  });
});

// -----------------------------------------------------------------------------
// adaptRequirements
// -----------------------------------------------------------------------------

describe("adaptRequirements", () => {
  it("returns no observations for an upstream failure", () => {
    const result = adaptRequirements(
      failureOutput("STATUS_NOT_FOUND"),
      "adult_average",
    );
    expect(result.observations.cp).toBeUndefined();
    expect(result.observations.de).toBeUndefined();
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0]?.code).toBe("UPSTREAM_DOMAIN_FAILURE");
  });

  it("returns both observations for a complete upstream result", () => {
    const result = adaptRequirements(
      outputWithRequirements(realRequirementsMap()),
      "adult_average",
    );
    expect(result.observations.cp?.value).toBe(630);
    expect(result.observations.de?.value).toBe(16.7);
    expect(result.diagnostics).toHaveLength(0);
  });

  it("preserves the available nutrient when the other is missing", () => {
    const map = new Map([...realRequirementsMap()].filter(([k]) => k !== "cp"));
    const result = adaptRequirements(
      outputWithRequirements(map),
      "adult_average",
    );
    expect(result.observations.cp).toBeUndefined();
    expect(result.observations.de?.value).toBe(16.7);
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: "MISSING_CP_REQUIREMENT" }),
    );
  });
});

// -----------------------------------------------------------------------------
// validateDfiBounds
// -----------------------------------------------------------------------------

describe("validateDfiBounds", () => {
  it("returns undefined for valid bounds", () => {
    expect(validateDfiBounds(0, 0)).toBeUndefined();
    expect(validateDfiBounds(5, 5)).toBeUndefined();
    expect(validateDfiBounds(7.5, 10)).toBeUndefined();
  });

  it("returns a diagnostic for invalid bounds", () => {
    expect(validateDfiBounds(10, 7.5)?.code).toBe("DFI_LOWER_GT_UPPER");
    expect(validateDfiBounds(-1, 5)?.code).toBe(
      "NEGATIVE_QUANTITY_OR_ANALYSIS",
    );
    expect(validateDfiBounds(Number.NaN, 5)?.code).toBe(
      "NON_FINITE_NUMERIC_VALUE",
    );
  });
});
