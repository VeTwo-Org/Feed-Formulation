import { describe, expect, it } from "vitest";

import {
  BasisConverter,
  FeedSchemaLoader,
  coefficientResolver,
  defaultTargetUnitRegistry,
  nutritionMath,
  type UnitSchema,
} from "@vetwo/nutrition-units";

/**
 * Smoke test for the installed @vetwo/nutrition-units package (public API).
 *
 * All Quantity values are built through FeedSchemaLoader so the test stays
 * strictly inside @vetwo/nutrition-units' public exports (a direct
 * `@vetwo/units` import would require declaring @vetwo/units in this
 * package's dependencies — pnpm does not resolve transitive deps).
 *
 * Every expected value below matches the package README / verified runtime
 * behavior of @vetwo/nutrition-units@0.0.1.
 */
const schema: UnitSchema = {
  feed: {
    asFed: {
      feedIntake: "kg/day",
      cp: "%",
      ca: "%",
      fe: "mg/kg",
      de: "Mcal/kg",
      vitA: "IU/kg",
      cpDmBasis: "% DM",
      dm: "%",
    },
    dryMatterBasis: {},
  },
  animal: { bodyWeight: "kg" },
  requirements: { cp: "g/day" },
  solver: { feedIntake: "kg/day" },
  feedConstraints: { maxKg: "kg/day" },
  mineralsLimits: { fe: "mg/day" },
  economics: { feedPrice: "cur/kg" },
};

const loader = new FeedSchemaLoader(schema);
const intake = loader.asFed("feedIntake", 10);

describe("@vetwo/nutrition-units (public API)", () => {
  it("computes nutrient contributions in the nutrient's reporting unit", () => {
    expect(
      nutritionMath.calculate(intake, loader.asFed("cp", 12), "cp").value,
    ).toBeCloseTo(1200, 6);
    expect(
      nutritionMath.calculate(intake, loader.asFed("ca", 0.9), "ca").value,
    ).toBeCloseTo(90, 6);
    expect(
      nutritionMath.calculate(intake, loader.asFed("fe", 80), "fe").value,
    ).toBeCloseTo(800, 6);
    expect(
      nutritionMath.calculate(intake, loader.asFed("de", 3.2), "de").value,
    ).toBeCloseTo(32, 6);
    expect(
      nutritionMath.calculate(intake, loader.asFed("vitA", 5000), "vitA").value,
    ).toBeCloseTo(50000, 6);
  });

  it("keeps per-unit reporting symbols", () => {
    expect(
      nutritionMath.calculate(intake, loader.asFed("cp", 12), "cp").unit.symbol,
    ).toBe("g/day");
    expect(
      nutritionMath.calculate(intake, loader.asFed("fe", 80), "fe").unit.symbol,
    ).toBe("mg/day");
    expect(
      nutritionMath.calculate(intake, loader.asFed("vitA", 5000), "vitA").unit
        .symbol,
    ).toBe("IU/day");
  });

  it("computes diet cost", () => {
    const cost = nutritionMath.calculateCost(
      intake,
      loader.economics("feedPrice", 0.35),
    );
    expect(cost.value).toBeCloseTo(3.5, 6);
    expect(cost.unit.symbol).toBe("cur/day");
  });

  it("sums same-nutrient contributions", () => {
    const total = nutritionMath.sum([
      nutritionMath.calculate(
        loader.asFed("feedIntake", 10),
        loader.asFed("cp", 12),
        "cp",
      ),
      nutritionMath.calculate(
        loader.asFed("feedIntake", 2),
        loader.asFed("cp", 12),
        "cp",
      ),
    ]);
    expect(total.value).toBeCloseTo(1440, 6);
    expect(() => nutritionMath.sum([])).toThrow();
  });

  it("resolves plain LP coefficients and bounds", () => {
    const oneUnitIntake = loader.feedConstraint("maxKg", 1); // 1 kg/day decision variable
    expect(
      typeof coefficientResolver.getCoefficient(
        oneUnitIntake,
        loader.asFed("cp", 12),
        "cp",
      ),
    ).toBe("number");
    expect(
      coefficientResolver.getCoefficient(
        oneUnitIntake,
        loader.asFed("cp", 12),
        "cp",
      ),
    ).toBeCloseTo(120, 6);
    expect(
      coefficientResolver.getCostCoefficient(
        oneUnitIntake,
        loader.economics("feedPrice", 0.35),
      ),
    ).toBeCloseTo(0.35, 6);
    expect(
      coefficientResolver.getBound(loader.requirement("cp", 500), "kg/day"),
    ).toBeCloseTo(0.5, 6);
  });

  it("converts between as-fed and dry-matter basis", () => {
    const dm = loader.asFed("dm", 88);
    const asFed = BasisConverter.toAsFed(loader.asFed("cpDmBasis", 15), dm);
    expect(asFed.value).toBeCloseTo(13.2, 6);
    expect(asFed.unit.symbol).toBe("%"); // DM basis tag stripped

    const dmBasis = BasisConverter.toDryMatterBasis(
      loader.asFed("cp", 13.2),
      dm,
    );
    expect(dmBasis.value).toBeCloseTo(15, 6);
    expect(dmBasis.unit.basis).toBe("DM");
  });

  it("exposes the default reporting units and overrides", () => {
    expect(defaultTargetUnitRegistry.getTargetUnit("vitA")).toBe("IU/day");
    expect(defaultTargetUnitRegistry.getTargetUnit("fe")).toBe("mg/day");
    expect(defaultTargetUnitRegistry.getTargetUnit("me")).toBe("Kcal/day");

    defaultTargetUnitRegistry.override("me", "Mcal/day");
    expect(defaultTargetUnitRegistry.getTargetUnit("me")).toBe("Mcal/day");
    defaultTargetUnitRegistry.override("me", "Kcal/day"); // restore
  });
});
