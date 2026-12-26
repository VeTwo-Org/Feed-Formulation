//==========================================================================================//
//  Formulation Domain — Phase 05 Horse Reference & Snapshot Tests                          //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { validateFormulationRequest } from "../../../calc/formulation/validation";
import { assembleValidRequest } from "./helpers";

function horseRequest(overrides: Record<string, unknown>): unknown {
  const { request } = assembleValidRequest();
  return { ...request, ...overrides };
}

describe("Phase 05 — horse reference and snapshot", () => {
  it("rejects a missing horse result", () => {
    const result = validateFormulationRequest(
      horseRequest({ horse: undefined }) as unknown,
    );
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "MISSING_HORSE_SNAPSHOT"),
    ).toBe(true);
  });

  it("rejects an incomplete horse adapter state", () => {
    const { request } = assembleValidRequest();
    const incomplete = {
      ...request,
      horse: {
        ...request.horse,
        state: "partial",
      },
    } as unknown;
    const result = validateFormulationRequest(incomplete);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "INCOMPLETE_HORSE_SNAPSHOT"),
    ).toBe(true);
  });

  it("rejects a missing snapshot", () => {
    const { request } = assembleValidRequest();
    const noSnapshot = {
      ...request,
      horse: { ...request.horse, snapshot: undefined },
    } as unknown;
    const result = validateFormulationRequest(noSnapshot);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "MISSING_HORSE_SNAPSHOT"),
    ).toBe(true);
  });

  it("rejects a mismatched horse reference", () => {
    const { request } = assembleValidRequest();
    const mismatched = {
      ...request,
      horse: {
        ...request.horse,
        horse: { ...request.horse.horse, weightKg: 600 },
      },
    } as unknown;
    const result = validateFormulationRequest(mismatched);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "INCONSISTENT_HORSE_REFERENCE"),
    ).toBe(true);
  });

  it("rejects a non-positive weight", () => {
    const { request } = assembleValidRequest();
    const bad = {
      ...request,
      horse: {
        ...request.horse,
        horse: { ...request.horse.horse, weightKg: 0 },
        snapshot: {
          ...request.horse.snapshot,
          horse: { ...request.horse.snapshot!.horse, weightKg: 0 },
        },
      },
    } as unknown;
    const result = validateFormulationRequest(bad);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "INVALID_REQUIREMENT_VALUE"),
    ).toBe(true);
  });

  it("rejects a missing CP requirement in the snapshot", () => {
    const { request } = assembleValidRequest();
    const missingCp = {
      ...request,
      horse: {
        ...request.horse,
        snapshot: {
          ...request.horse.snapshot,
          cp: { kind: "missing" },
        },
      },
    } as unknown;
    const result = validateFormulationRequest(missingCp);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "UNRESOLVED_CP_REQUIREMENT"),
    ).toBe(true);
  });

  it("rejects DFI lower greater than upper", () => {
    const { request } = assembleValidRequest();
    const reversed = {
      ...request,
      horse: {
        ...request.horse,
        snapshot: {
          ...request.horse.snapshot,
          dfiLower: { semantics: "minimum", value: 10, unit: "kg/day" },
          dfiUpper: { semantics: "maximum", value: 7.5, unit: "kg/day" },
        },
      },
    } as unknown;
    const result = validateFormulationRequest(reversed);
    expect(result.ok).toBe(false);
    expect(result.blocking.some((d) => d.code === "DFI_LOWER_GT_UPPER")).toBe(
      true,
    );
  });

  it("allows zero DFI and zero CP/DE values", () => {
    const { request } = assembleValidRequest();
    const zeroed = {
      ...request,
      horse: {
        ...request.horse,
        snapshot: {
          ...request.horse.snapshot,
          cp: { semantics: "minimum", value: 0, unit: "g/day" },
          de: { semantics: "minimum", value: 0, unit: "Mcal/day" },
          dfiLower: { semantics: "minimum", value: 0, unit: "kg/day" },
          dfiUpper: { semantics: "maximum", value: 0, unit: "kg/day" },
        },
        observations: {
          cp: {
            nutrientKey: "cp",
            semantics: "minimum",
            value: 0,
            unit: "g/day",
            reportedValue: 0,
            reportedUnit: "g/day",
            timeBasis: "dailyTotal",
            diagnostics: [],
          },
          de: {
            nutrientKey: "de",
            semantics: "minimum",
            value: 0,
            unit: "Mcal/day",
            reportedValue: 0,
            reportedUnit: "Mcal/day",
            timeBasis: "dailyTotal",
            diagnostics: [],
          },
          dfi: {
            species: "horse",
            statusId: "adult_average",
            weightKg: 500,
            consumptionRange: { lowEnd: 0, highEnd: 0, unit: "%" },
            dailyFeedIntake: { lowEnd: 0, highEnd: 0, unit: "kg/day" },
            basis: "asFed",
            source: "x",
            diagnostics: [],
          },
        },
      },
    } as unknown;
    const result = validateFormulationRequest(zeroed);
    expect(result.ok).toBe(true);
  });
});
