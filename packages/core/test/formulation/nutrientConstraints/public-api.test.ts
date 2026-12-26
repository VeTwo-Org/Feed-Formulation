import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import * as nutrientConstraints from "../../../calc/formulation/nutrientConstraints";
import {
  buildCrudeProteinConstraint,
  buildDigestibleEnergyConstraint,
  buildHorseNutrientConstraints,
} from "../../../calc/formulation/nutrientConstraints";
import { buildRealInput, makeSyntheticInput } from "./helpers";

function source(path: string): string {
  return readFileSync(
    fileURLToPath(new URL("../../../../../" + path, import.meta.url)),
    "utf8",
  );
}

function minimum(value: number, unit: string) {
  return { semantics: "minimum" as const, value, unit, source: "synthetic" };
}

describe("Phase 10 public API and boundaries", () => {
  it("exposes the builders and no solver/objective API", () => {
    expect(typeof buildHorseNutrientConstraints).toBe("function");
    expect(typeof buildCrudeProteinConstraint).toBe("function");
    expect(typeof buildDigestibleEnergyConstraint).toBe("function");
    expect(
      Object.keys(nutrientConstraints).some((key) =>
        /solve|optimi|objective/i.test(key),
      ),
    ).toBe(false);
  });

  it("uses stable ids independent of feed order and display names", () => {
    const feeds = [
      { itemId: "item-a", feedId: "feed_a", cp: 120, de: 3 },
      { itemId: "item-b", feedId: "feed_b", cp: 80, de: 2 },
    ] as const;
    const first = buildHorseNutrientConstraints(
      makeSyntheticInput(feeds, minimum(900, "g/day"), minimum(22, "Mcal/day")),
    );
    const reversed = buildHorseNutrientConstraints(
      makeSyntheticInput(
        [...feeds].reverse(),
        minimum(900, "g/day"),
        minimum(22, "Mcal/day"),
        { reverseVariables: true },
      ),
    );
    expect(first.ok).toBe(true);
    expect(reversed.ok).toBe(true);
    if (!first.ok || !reversed.ok) return;
    expect(first.constraints.cp.id).toBe("cp-daily-total");
    expect(first.constraints.de.id).toBe("de-daily-total");
    expect(reversed.constraints.cp.id).toBe("cp-daily-total");
    expect(reversed.constraints.de.id).toBe("de-daily-total");
  });

  it("has no legacy formulation, solver, or objective imports", () => {
    const files = [
      "packages/core/calc/formulation/nutrientConstraints/types.ts",
      "packages/core/calc/formulation/nutrientConstraints/bounds.ts",
      "packages/core/calc/formulation/nutrientConstraints/builder.ts",
      "packages/core/calc/formulation/nutrientConstraints/index.ts",
    ];
    const forbidden = [
      /calc[\\/]engine/,
      /calc[\\/]solver/,
      /forceDynamicFormulation/,
      /softDynamicFormulation/,
      /from\s+["'][^"]*highs/,
      /Math\.random/,
      /Date\.now/,
      /new Date\(/,
    ];
    for (const file of files) {
      const content = source(file);
      for (const pattern of forbidden) {
        expect(content, `${file} matched ${pattern}`).not.toMatch(pattern);
      }
    }
  });

  it("does not mutate the real input objects", () => {
    const input = buildRealInput();
    const snapshot = structuredClone(input);
    const result = buildHorseNutrientConstraints(input);
    expect(result.ok).toBe(true);
    expect(input).toEqual(snapshot);
  });

  it("returns typed success/failure results with nullable metadata on failure", () => {
    const input = makeSyntheticInput(
      [{ itemId: "a", feedId: "feed_a", cp: 120, de: 3 }],
      { semantics: "target", value: 900, unit: "g/day", source: "synthetic" },
      minimum(22, "Mcal/day"),
    );
    const result = buildHorseNutrientConstraints(input);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.constraints).toBeNull();
    expect(result.metadata).toBeNull();
    expect(result.blocking.length).toBeGreaterThan(0);
  });
});
