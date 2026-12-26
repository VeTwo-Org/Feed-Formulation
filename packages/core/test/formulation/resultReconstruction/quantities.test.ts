import { describe, expect, it } from "vitest";
import {
  normalizeFormulationRequest,
  reconstructSolverResult,
  type Missing,
  type Present,
} from "../../../calc/formulation";
import { assemble, buildSyntheticComponents } from "../model/helpers";
import { approval, realModel } from "../model-validation/helpers";
import {
  assembleRequest,
  realClassifiedFeed,
  realHorseResult,
  real500Request,
  selection,
} from "../normalization/helpers";
import { TEST_POLICY, solveFake } from "./helpers";

function twoFeedFixture() {
  const request = assembleRequest(realHorseResult(500), [
    selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
    selection("item-1", realClassifiedFeed("oats_grain")),
  ]);
  const normalized = normalizeFormulationRequest(request).normalized;
  if (!normalized) throw new Error("normalization failed");

  const components = buildSyntheticComponents(
    [
      {
        itemId: "item-0",
        feedId: "alfalfa_hay_early_bloom",
        cp: 180,
        de: 2.24,
      },
      { itemId: "item-1", feedId: "oats_grain", cp: 118, de: 2.85 },
    ],
    normalized.cpRequirement,
    normalized.deRequirement,
    {
      dfiLower: normalized.dfiLower,
      dfiUpper: normalized.dfiUpper,
    },
  );
  const assembled = assemble(components, approval());
  if (!assembled.ok) {
    throw new Error(
      `failed to assemble two-feed model: ${assembled.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  return { model: assembled.model, request };
}

function present(value: Present<number> | Missing): number | null {
  return value.kind === "present" ? value.value : null;
}

function dmFraction(
  request: ReturnType<typeof real500Request>,
  index: number,
): number {
  const dm = request.selectedFeeds[index]!.feed.dryMatter;
  if (dm.status !== "present" || typeof dm.value !== "number") {
    throw new Error("test fixture feed lacks usable DM");
  }
  return dm.value / 100;
}

function withDmOverride(index: number, dryMatter: Record<string, unknown>) {
  const request = real500Request();
  return {
    ...request,
    selectedFeeds: request.selectedFeeds.map((entry, entryIndex) =>
      entryIndex === index
        ? {
            ...entry,
            feed: {
              ...entry.feed,
              dryMatter: {
                ...entry.feed.dryMatter,
                ...dryMatter,
              },
            },
          }
        : entry,
    ),
  };
}

function withMissingDm(index: number) {
  return withDmOverride(index, {
    status: "missing",
    value: undefined,
    fieldPath: "dm",
    source: "test-only missing DM fixture",
  });
}

function withInvalidDm(index: number, value: number) {
  return withDmOverride(index, {
    status: "present",
    value,
    unit: "%",
    basis: "asFed",
    fieldPath: "dm",
    source: "test-only invalid DM fixture",
  });
}

describe("Phase 14 quantity reconstruction", () => {
  it("converts as-fed model quantities to an explicit DM output basis", async () => {
    const { model, request } = twoFeedFixture();
    const result = await solveFake(model, [6, 2], 0);

    const output = reconstructSolverResult(result, {
      model,
      request,
      outputBasis: "kgDMPerDay",
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(
      output.ingredients!.every(
        (ingredient) => ingredient.quantityBasis === "kgDMPerDay",
      ),
    ).toBe(true);
    expect(output.totals!.quantityBasis).toBe("kgDMPerDay");
    expect(output.totals!.dfi.basis).toBe("kgAsFedPerDay");
    expect(output.totals!.dfi.actual).toBe(8);

    const expectedDm = [0, 1].map(
      (index) => [6, 2][index]! * dmFraction(request, index),
    );
    output.ingredients!.forEach((ingredient, index) => {
      expect(ingredient.quantity).toBeCloseTo(expectedDm[index]!, 12);
      expect(present(ingredient.dmQuantity)).toBeCloseTo(
        expectedDm[index]!,
        12,
      );
      expect(present(ingredient.asFedQuantity)).toBe([6, 2][index]);
    });
    expect(output.totals!.quantity.value).toBeCloseTo(
      expectedDm.reduce((sum, value) => sum + value, 0),
      12,
    );
    expect(present(output.totals!.dmQuantity)).toBeCloseTo(
      output.totals!.quantity.value,
      12,
    );
    expect(present(output.totals!.asFedQuantity)).toBe(8);
    expect(output.totals!.dfi.actual).toBe(8);
  });

  it("accepts as-fed output with explicitly missing per-feed DM", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const request = withMissingDm(0);

    const output = reconstructSolverResult(result, {
      model,
      request,
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.ingredients![0]!.dmQuantity.kind).toBe("missing");
    expect(output.ingredients![1]!.dmQuantity.kind).toBe("present");
    expect(output.totals!.dmQuantity.kind).toBe("missing");
    expect(output.totals!.asFedQuantity.kind).toBe("present");
    expect(output.totals!.quantity.value).toBe(9);
  });

  it("is inconclusive when DM output requires missing DM", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);

    const output = reconstructSolverResult(result, {
      model,
      request: withMissingDm(0),
      outputBasis: "kgDMPerDay",
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("inconclusive_missing_verification");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "MISSING_DM_FOR_NORMALIZATION",
    );
  });

  it("rejects invalid DM instead of defaulting or zero-filling", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);

    const output = reconstructSolverResult(result, {
      model,
      request: withInvalidDm(0, 0),
      outputBasis: "kgDMPerDay",
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("inconclusive_missing_verification");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "MISSING_DM_FOR_NORMALIZATION",
    );
  });

  it("reconstructs without a request using model feed identity and explicit missing DM", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);

    const output = reconstructSolverResult(result, {
      model,
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.ingredients!.map((ingredient) => ingredient.feedId)).toEqual([
      "alfalfa_hay_early_bloom",
      "oats_grain",
      "limestone",
    ]);
    expect(
      output.ingredients!.every(
        (ingredient) => ingredient.dmQuantity.kind === "missing",
      ),
    ).toBe(true);
    expect(output.totals!.dmQuantity.kind).toBe("missing");
    expect(output.totals!.quantity.value).toBe(9);
  });
});
