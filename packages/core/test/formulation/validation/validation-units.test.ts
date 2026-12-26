//==========================================================================================//
//  Formulation Domain — Phase 05 Unit & Basis Validation Tests                             //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  validateFeedBasis,
  validateFeedNumericValue,
  validateFeedUnit,
} from "../../../calc/formulation/validation/units";

const CONTEXT = { feedId: "test_feed", fieldPath: "selectedFeeds[0].feed.cp" };

function descriptor(
  overrides: Record<string, unknown>,
): Record<string, unknown> {
  return {
    status: "present",
    value: 10,
    unit: "%",
    basis: "asFed",
    fieldPath: "cp",
    source: "data/horse/feeds.json",
    ...overrides,
  };
}

describe("Phase 05 — feed unit validation", () => {
  it("accepts canonical CP unit %", () => {
    expect(
      validateFeedUnit(descriptor({ unit: "%" }) as any, "cp", CONTEXT),
    ).toBeUndefined();
  });

  it("accepts canonical DE unit Mcal/kg", () => {
    const ctx = { ...CONTEXT, fieldPath: "selectedFeeds[0].feed.de" };
    expect(
      validateFeedUnit(descriptor({ unit: "Mcal/kg" }) as any, "de", ctx),
    ).toBeUndefined();
  });

  it("accepts canonical DM unit %", () => {
    const ctx = { ...CONTEXT, fieldPath: "selectedFeeds[0].feed.dryMatter" };
    expect(
      validateFeedUnit(descriptor({ unit: "%" }) as any, "dm", ctx),
    ).toBeUndefined();
  });

  it("rejects an empty unit", () => {
    const entry = validateFeedUnit(
      descriptor({ unit: "" }) as any,
      "cp",
      CONTEXT,
    );
    expect(entry).toBeDefined();
    expect(entry!.code).toBe("UNKNOWN_FEED_NUTRIENT_UNIT");
  });

  it("rejects an unparseable unit", () => {
    const entry = validateFeedUnit(
      descriptor({ unit: "bogus-unit" }) as any,
      "cp",
      CONTEXT,
    );
    expect(entry!.code).toBe("UNKNOWN_FEED_NUTRIENT_UNIT");
  });

  it("rejects an energy unit for CP (incompatible dimension)", () => {
    const entry = validateFeedUnit(
      descriptor({ unit: "Mcal" }) as any,
      "cp",
      CONTEXT,
    );
    expect(entry!.code).toBe("INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects a mass-per-time unit for CP (incompatible dimension)", () => {
    const entry = validateFeedUnit(
      descriptor({ unit: "kg/day" }) as any,
      "cp",
      CONTEXT,
    );
    expect(entry!.code).toBe("INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("accepts a dimensionally compatible but non-canonical unit for CP", () => {
    const ctx = { ...CONTEXT, fieldPath: "selectedFeeds[0].feed.cp" };
    expect(
      validateFeedUnit(descriptor({ unit: "g/kg" }) as any, "cp", ctx),
    ).toBeUndefined();
  });
});

describe("Phase 05 — feed basis validation", () => {
  it("accepts asFed and DM bases", () => {
    expect(
      validateFeedBasis(descriptor({ basis: "asFed" }) as any, "cp", CONTEXT),
    ).toBeUndefined();
    expect(
      validateFeedBasis(descriptor({ basis: "DM" }) as any, "cp", CONTEXT),
    ).toBeUndefined();
  });

  it("rejects a missing basis", () => {
    const entry = validateFeedBasis(
      descriptor({ basis: undefined }) as any,
      "cp",
      CONTEXT,
    );
    expect(entry!.code).toBe("UNSUPPORTED_FEED_MEASUREMENT_BASIS");
  });

  it("rejects an unknown basis", () => {
    const entry = validateFeedBasis(
      descriptor({ basis: "foo" as any }) as any,
      "cp",
      CONTEXT,
    );
    expect(entry!.code).toBe("UNSUPPORTED_FEED_MEASUREMENT_BASIS");
  });
});

describe("Phase 05 — feed numeric value validation", () => {
  it("accepts zero and positive values for CP, DE, DM", () => {
    for (const nutrient of ["cp", "de", "dm"] as const) {
      expect(
        validateFeedNumericValue(
          descriptor({ value: 0 }) as any,
          nutrient,
          CONTEXT,
        ),
      ).toBeUndefined();
      expect(
        validateFeedNumericValue(
          descriptor({ value: 12.5 }) as any,
          nutrient,
          CONTEXT,
        ),
      ).toBeUndefined();
    }
  });

  it("rejects negative CP and DE", () => {
    for (const nutrient of ["cp", "de"] as const) {
      const entry = validateFeedNumericValue(
        descriptor({ value: -1 }) as any,
        nutrient,
        CONTEXT,
      );
      expect(entry!.code).toBe("NEGATIVE_QUANTITY_OR_ANALYSIS");
    }
  });

  it("rejects non-finite CP and DE", () => {
    const entry = validateFeedNumericValue(
      descriptor({ value: NaN }) as any,
      "cp",
      CONTEXT,
    );
    expect(entry!.code).toBe("INVALID_FEED_NUTRIENT_ANALYSIS");
  });

  it("rejects DM above 100", () => {
    const entry = validateFeedNumericValue(
      descriptor({ value: 101 }) as any,
      "dm",
      CONTEXT,
    );
    expect(entry!.code).toBe("INVALID_FEED_DM_VALUE");
  });

  it("accepts DM at 0 and 100", () => {
    expect(
      validateFeedNumericValue(descriptor({ value: 0 }) as any, "dm", CONTEXT),
    ).toBeUndefined();
    expect(
      validateFeedNumericValue(
        descriptor({ value: 100 }) as any,
        "dm",
        CONTEXT,
      ),
    ).toBeUndefined();
  });
});
