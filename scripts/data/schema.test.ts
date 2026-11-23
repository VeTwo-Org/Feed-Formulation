import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  FeedDatasetSchema,
  MineralLimitsDatasetSchema,
  RequirementsDatasetSchema,
  SpeciesMetadataSchema,
  validateSharedDataset,
} from "./schema";

describe("SpeciesMetadataSchema", () => {
  const valid = {
    id: "horse",
    name: "Horse",
    schemaVersion: 1,
    dataVersion: "1.0.0",
  };

  it("accepts valid metadata", () => {
    assert.equal(SpeciesMetadataSchema.safeParse(valid).success, true);
  });

  it("rejects ids that are not kebab-case", () => {
    for (const id of ["Horse", "horse_feed", "horse feed", ""]) {
      const r = SpeciesMetadataSchema.safeParse({ ...valid, id });
      assert.equal(r.success, false, `id ${id} should fail`);
    }
  });

  it("rejects missing/invalid versions", () => {
    assert.equal(
      SpeciesMetadataSchema.safeParse({ ...valid, schemaVersion: 0 }).success,
      false,
    );
    assert.equal(
      SpeciesMetadataSchema.safeParse({ ...valid, dataVersion: "1.0" }).success,
      false,
    );
    assert.equal(
      SpeciesMetadataSchema.safeParse({ ...valid, name: "" }).success,
      false,
    );
  });
});

describe("FeedDatasetSchema", () => {
  it("accepts a realistic feed table", () => {
    const r = FeedDatasetSchema.safeParse({
      Corn_grain: { type: "energy", dm: 88, cp: 9.1, ca: 0.05, p: 0.27 },
      Limestone: { type: ["mineral_calcium", "mineral_phosphorus"], ca: 38 },
    });
    assert.equal(r.success, true);
  });

  it("accepts an explicitly empty table", () => {
    assert.equal(FeedDatasetSchema.safeParse({}).success, true);
  });

  it("rejects invalid ids, missing types and bad nutrients", () => {
    assert.equal(
      FeedDatasetSchema.safeParse({ "Bad Name!": { type: "energy" } }).success,
      false,
    );
    assert.equal(FeedDatasetSchema.safeParse({ Corn: {} }).success, false);
    assert.equal(
      FeedDatasetSchema.safeParse({ Corn: { type: "energy", cp: -1 } }).success,
      false,
    );
    assert.equal(
      FeedDatasetSchema.safeParse({ Corn: { type: "energy", cp: "high" } })
        .success,
      false,
    );
  });
});

describe("RequirementsDatasetSchema", () => {
  it("accepts heterogeneous legacy requirement tables", () => {
    assert.equal(
      RequirementsDatasetSchema.safeParse({
        requirements: { maintenance: { 50: { cp: 95 } } },
        units: { cp: "g" },
      }).success,
      true,
    );
  });

  it("rejects non-objects", () => {
    assert.equal(RequirementsDatasetSchema.safeParse([1]).success, false);
    assert.equal(RequirementsDatasetSchema.safeParse("x").success, false);
  });
});

describe("MineralLimitsDatasetSchema", () => {
  const valid = {
    calcium: { unit: "g/day", min: 20, max: 120, tolerancePercent: 5 },
    phosphorus: { unit: "g/day", min: 12, max: 80, tolerancePercent: 5 },
  };

  it("accepts valid limits", () => {
    assert.equal(MineralLimitsDatasetSchema.safeParse(valid).success, true);
  });

  it("rejects min > max and missing minerals", () => {
    assert.equal(
      MineralLimitsDatasetSchema.safeParse({
        ...valid,
        calcium: { ...valid.calcium, min: 200 },
      }).success,
      false,
    );
    assert.equal(
      MineralLimitsDatasetSchema.safeParse({ calcium: valid.calcium }).success,
      false,
    );
  });
});

describe("validateSharedDataset", () => {
  it("accepts string-only unit tables", () => {
    assert.equal(
      validateSharedDataset("units.json", { feed: { dm: "%", cp: "%" } }),
      null,
    );
  });

  it("rejects non-string leaves in unit tables", () => {
    const reason = validateSharedDataset("feed-units.json", {
      Units: { dm: "%", cp: 5 },
    });
    assert.match(reason ?? "", /cp/);
  });

  it("rejects non-objects and empty objects", () => {
    assert.notEqual(validateSharedDataset("units.json", []), null);
    assert.notEqual(validateSharedDataset("units.json", {}), null);
  });
});
