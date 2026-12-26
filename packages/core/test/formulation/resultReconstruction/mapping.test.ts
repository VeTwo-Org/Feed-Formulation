import { describe, expect, it } from "vitest";
import { reconstructSolverResult } from "../../../calc/formulation";
import { assemble, buildSyntheticComponents } from "../model/helpers";
import {
  CP_REQUIREMENT,
  DE_REQUIREMENT,
  approval,
  realModel,
} from "../model-validation/helpers";
import { real500Request } from "../normalization/helpers";
import { TEST_POLICY, cloneResult, solveFake } from "./helpers";

describe("Phase 14 solution mapping", () => {
  it("preserves repeated source feeds with distinct selected item ids", async () => {
    const components = buildSyntheticComponents(
      [
        { itemId: "item-a", feedId: "feed_a", cp: 120, de: 3 },
        { itemId: "item-b", feedId: "feed_a", cp: 120, de: 3 },
      ],
      CP_REQUIREMENT,
      DE_REQUIREMENT,
      {},
    );
    const assembled = assemble(components, approval());
    if (!assembled.ok)
      throw new Error("failed to assemble duplicate-feed model");
    const result = await solveFake(assembled.model, [8, 0], 0);

    const output = reconstructSolverResult(result, {
      model: assembled.model,
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.ingredients).toHaveLength(2);
    expect(
      output.ingredients!.map((ingredient) => ingredient.selectedItemId),
    ).toEqual(["item-a", "item-b"]);
    expect(
      output.ingredients!.every(
        (ingredient) => ingredient.sourceFeedId === "feed_a",
      ),
    ).toBe(true);
    expect(
      output.ingredients!.map((ingredient) => ingredient.quantity),
    ).toEqual([8, 0]);
  });

  it("maps by selected item id, not request array position", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const request = real500Request();
    const reordered = {
      ...request,
      selectedFeeds: [...request.selectedFeeds].reverse(),
    };

    const output = reconstructSolverResult(result, {
      model,
      request: reordered,
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(
      output.ingredients!.map((ingredient) => ingredient.selectedItemId),
    ).toEqual(["item-0", "item-1", "item-2"]);
    expect(
      output.ingredients!.map((ingredient) => ingredient.quantity),
    ).toEqual([6, 2, 1]);
    expect(output.ingredients!.map((ingredient) => ingredient.feedId)).toEqual([
      "alfalfa_hay_early_bloom",
      "oats_grain",
      "limestone",
    ]);
  });

  it("rejects an unknown solver key without inventing a variable", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const corrupted = cloneResult(result);
    corrupted.accepted!.variableValues["auxiliary"] = 0;

    const output = reconstructSolverResult(corrupted, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_invalid_input");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "INVALID_MODEL_INPUT",
    );
  });

  it("does not use display names as identity keys", async () => {
    const baseModel = realModel();
    const model = structuredClone(baseModel);
    model.variables[0] = {
      ...model.variables[0]!,
      displayName: "WRONG DISPLAY NAME",
    };
    const result = await solveFake(model, [6, 2, 1], 0);

    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.ingredients![0]!.feedId).toBe("alfalfa_hay_early_bloom");
    expect(output.ingredients![0]!.displayName).not.toBe("WRONG DISPLAY NAME");
  });

  it("rejects a request containing a feed absent from the model", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const request = real500Request();
    const extra = {
      ...request.selectedFeeds[0]!,
      itemId: "item-extra",
    };
    const output = reconstructSolverResult(result, {
      model,
      request: { ...request, selectedFeeds: [...request.selectedFeeds, extra] },
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_invalid_input");
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "INVALID_MODEL_INPUT",
    );
  });
});
