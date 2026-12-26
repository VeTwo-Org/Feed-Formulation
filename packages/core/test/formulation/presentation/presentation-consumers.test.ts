import { describe, expect, it } from "vitest";
import {
  buildFormulationPresentation,
  reconstructSolverResult,
} from "../../../calc/formulation";
import { realModel } from "../model-validation/helpers";
import { real500Request } from "../normalization/helpers";
import { TEST_POLICY, solveFake } from "../resultReconstruction/helpers";

function plainText(
  presentation: ReturnType<typeof buildFormulationPresentation>,
): string {
  if (presentation.kind === "failure") {
    return `FAIL ${presentation.reason}: ${presentation.summary}`;
  }
  const rows = presentation.ingredients
    .map(
      (ingredient) =>
        `${ingredient.displayName ?? ingredient.feedId ?? ingredient.variableId}\t${ingredient.quantityDisplay}`,
    )
    .join("\n");
  return [
    rows,
    `total\t${presentation.totals.quantityDisplay}`,
    `cp\t${presentation.totals.cpDisplay}`,
    `de\t${presentation.totals.deDisplay}`,
  ].join("\n");
}

function minimalHtml(
  presentation: ReturnType<typeof buildFormulationPresentation>,
): string {
  if (presentation.kind === "failure") {
    return `<section><h1>${presentation.reason}</h1></section>`;
  }
  const rows = presentation.ingredients
    .map(
      (ingredient) =>
        `<tr><td>${ingredient.displayName ?? ingredient.feedId ?? ingredient.variableId}</td><td>${ingredient.quantityDisplay}</td></tr>`,
    )
    .join("");
  return `<table>${rows}<tr><td>total</td><td>${presentation.totals.quantityDisplay}</td></tr></table>`;
}

describe("Phase 15 presentation consumers", () => {
  it("shares one formulation model across plain-text and HTML adapters", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const outcome = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("formulation");
    if (presentation.kind !== "formulation") return;
    expect(plainText(presentation)).toContain("9");
    expect(minimalHtml(presentation)).toContain("9");
    expect(plainText(presentation)).toBe(
      plainText(buildFormulationPresentation(outcome, { model })),
    );
  });

  it("keeps failure output table-free in consumer adapters", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const outcome = reconstructSolverResult(result, {
      model,
      request: real500Request(),
    });
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("failure");
    if (presentation.kind !== "failure") return;
    expect(plainText(presentation)).toContain("numerical_policy_unavailable");
    expect(minimalHtml(presentation)).not.toContain("<table>");
  });
});
