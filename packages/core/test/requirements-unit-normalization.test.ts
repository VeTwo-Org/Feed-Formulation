import { describe, expect, it } from "vitest";
import { requirements as horseSource } from "@vetwo/feed-data-horse";
import { nutrientRequirement } from "../calc/requirements/resolver";
import { RequirementsProvider } from "../calc/requirements/provider";
import { buildRawSpeciesRequirements } from "../calc/requirements/loader";

function successful(species: string, status: string, weightKg: number) {
  const output = nutrientRequirement({ species, status, weightKg });
  if (!output.ok) throw new Error(`${output.code}: ${output.message}`);
  return output.result;
}

describe("production CP normalization", () => {
  it.each([
    ["horse", "adult_average", 200, 252, "g", 0.252],
    ["dairy", "maintenance_mature_lactating_cows", 400, 318, "g", 0.318],
  ] as const)(
    "normalizes %s CP from its declared source unit",
    (species, status, weight, sourceValue, sourceUnit, expected) => {
      const entry = successful(species, status, weight).requirements.get("cp");
      expect(entry).toBeDefined();
      expect(entry?.sourceValue).toBe(sourceValue);
      expect(entry?.sourceUnit).toBe(sourceUnit);
      expect(entry?.value).toBeCloseTo(expected);
      expect(entry?.unit).toBe("kg");
      expect(entry?.quantity.value).toBeCloseTo(expected);
      expect(entry?.quantity.unit.symbol).toBe("kg");
      expect(entry?.identity).toBe("cp");
    },
  );

  it("uses the units engine for an explicit 250 g to 0.25 kg conversion", () => {
    const provider = new RequirementsProvider();
    provider.register(
      "horse",
      buildRawSpeciesRequirements(
        "horse",
        { "200": { test: { cp: 250 } } },
        { cp: "g" },
      ),
    );
    const output = nutrientRequirement(
      { species: "horse", status: "test", weightKg: 200 },
      provider,
    );
    expect(output.ok).toBe(true);
    if (!output.ok) return;
    const cp = output.result.requirements.get("cp");
    expect(cp?.sourceValue).toBe(250);
    expect(cp?.sourceUnit).toBe("g");
    expect(cp?.value).toBe(0.25);
    expect(cp?.quantity.unit.symbol).toBe("kg");
  });

  it("does not mutate canonical production source data", () => {
    const sourceCp = horseSource["200"]?.adult_average?.cp;
    expect(sourceCp).toBe(252);
    successful("horse", "adult_average", 200);
    expect(horseSource["200"]?.adult_average?.cp).toBe(252);
  });

  it.each(["beef", "goat", "sheep"] as const)(
    "reports %s unavailable when its production unit declarations are incomplete or incompatible",
    (species) => {
      const output = nutrientRequirement({
        species,
        status: "maintenance",
        weightKg: 50,
      });
      expect(output.ok).toBe(false);
      if (!output.ok) expect(output.code).toBe("UNREGISTERED_SPECIES");
    },
  );
});

describe("production DE normalization", () => {
  it("divides the Horse daily source by actual animal weight", () => {
    const result = successful("horse", "adult_average", 200);
    const de = result.requirements.get("de");
    expect(de?.sourceValue).toBe(6.7);
    expect(de?.sourceUnit).toBe("Mcal/day");
    expect(de?.value).toBeCloseTo(6.7 / 200);
    expect(de?.unit).toBe("Mcal/kg");
    expect(de?.quantity.unit.symbol).toBe("Mcal/kg");
  });

  it("uses different actual weights in the normalization", () => {
    const at200 = successful("horse", "adult_average", 200).requirements.get(
      "de",
    );
    const at400 = successful("horse", "adult_average", 400).requirements.get(
      "de",
    );
    expect(at200?.value).toBeCloseTo(6.7 / 200);
    expect(at400?.value).toBeCloseTo(13.4 / 400);
    expect(at200?.value).not.toBe(at400?.value);
  });

  it("preserves a source already expressed in Mcal/kg", () => {
    const provider = new RequirementsProvider();
    provider.register(
      "horse",
      buildRawSpeciesRequirements(
        "horse",
        { "200": { test: { de: 0.03 } } },
        { de: "Mcal/kg" },
      ),
    );
    const output = nutrientRequirement(
      { species: "horse", status: "test", weightKg: 200 },
      provider,
    );
    expect(output.ok).toBe(true);
    if (!output.ok) return;
    const de = output.result.requirements.get("de");
    expect(de?.value).toBe(0.03);
    expect(de?.unit).toBe("Mcal/kg");
    expect(de?.sourceUnit).toBe("Mcal/kg");
  });

  it("rejects a dimensionally incompatible DE source unit", () => {
    const provider = new RequirementsProvider();
    provider.register(
      "horse",
      buildRawSpeciesRequirements(
        "horse",
        { "200": { test: { de: 30 } } },
        { de: "g" },
      ),
    );
    const output = nutrientRequirement(
      { species: "horse", status: "test", weightKg: 200 },
      provider,
    );
    expect(output.ok).toBe(false);
    if (!output.ok) expect(output.code).toBe("INVALID_NUTRITIONAL_BASIS");
  });

  it("rejects Rabbit DE because its source declaration has no safe daily or per-weight basis", () => {
    const output = nutrientRequirement({
      species: "rabbit",
      status: "growth",
      weightKg: 2,
    });
    // The current generated requirements-unit contract conflicts with Rabbit's
    // species unit declaration, so the resolver reports a domain-level error.
    if (output.ok)
      throw new Error("Rabbit DE source basis must remain unsupported");
    expect(output.code).toBe("UNSUPPORTED_NUTRITIONAL_BASIS");
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid Horse weight %s",
    (weightKg) => {
      const output = nutrientRequirement({
        species: "horse",
        status: "adult_average",
        weightKg,
      });
      expect(output.ok).toBe(false);
      if (!output.ok) expect(output.code).toBe("INVALID_PARAMETERS");
    },
  );

  it("rejects missing Horse weight before daily DE normalization", () => {
    const output = nutrientRequirement({
      species: "horse",
      status: "adult_average",
      weightKg: undefined as unknown as number,
    });
    expect(output.ok).toBe(false);
    if (!output.ok) expect(output.code).toBe("INVALID_PARAMETERS");
  });
});
