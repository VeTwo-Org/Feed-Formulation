//==========================================================================================//
//  Formulation Domain — Phase 06 Normalization API Tests                                   //
//  Result shape, readiness gating, diagnostic merging/ordering, and metadata.               //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import type { FormulationSettings } from "../../../calc/formulation/types";
import {
  realClassifiedFeed,
  realHorseResult,
  selection,
} from "../request-assembly/helpers";
import {
  assembleRequest,
  real500Request,
  syntheticFeedWith,
} from "./helpers";

describe("Phase 06 normalization API", () => {
  it("returns a complete as-fed result for a valid request", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized).not.toBeNull();
    expect(result.blocking).toHaveLength(0);
    expect(result.metadata.completeness).toBe("complete");
    expect(result.metadata.effectiveQuantityBasis).toBe("kgAsFedPerDay");
    expect(result.metadata.quantityBasisDeclared).toBe(false);
    expect(result.metadata.feedCount).toBe(3);
    expect(result.metadata.coefficientCount).toBe(3);
    expect(result.metadata.conversionOperationCount).toBeGreaterThan(0);
    expect(
      result.warnings.some((w) => w.code === "QUANTITY_BASIS_NOT_DECLARED"),
    ).toBe(true);
  });

  it("reports the declared as-fed basis without a basis warning", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            realClassifiedFeed("alfalfa_hay_early_bloom"),
          ),
        ],
        { quantityBasis: "kgAsFedPerDay" } satisfies FormulationSettings,
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.metadata.quantityBasisDeclared).toBe(true);
    expect(result.metadata.declaredQuantityBasis).toBe("kgAsFedPerDay");
    expect(
      result.warnings.some((w) => w.code === "QUANTITY_BASIS_NOT_DECLARED"),
    ).toBe(false);
  });

  it("returns normalized null and blocking diagnostics when Phase 05 is not ready", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ dryMatter: { status: "missing" } }),
          ),
        ],
        { quantityBasis: "kgDMPerDay" } satisfies FormulationSettings,
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.normalized).toBeNull();
    expect(result.blocking.length).toBeGreaterThan(0);
  });

  it("does not emit info-severity diagnostics", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const entry of result.diagnostics) {
      expect(entry.severity).not.toBe("info");
    }
  });

  it("merges, dedupes, and deterministically orders diagnostics", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection("item-a", realClassifiedFeed("alfalfa_hay_early_bloom")),
          selection("item-b", realClassifiedFeed("alfalfa_hay_early_bloom")),
          selection(
            "item-c",
            syntheticFeedWith({ dryMatter: { status: "missing" } }),
          ),
        ],
        { quantityBasis: "kgDMPerDay" } satisfies FormulationSettings,
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    const keys = result.diagnostics.map((entry) => entry.code);
    expect(new Set(keys)).toHaveLength(keys.length);
    expect(result.blocking.length).toBeGreaterThan(0);
    expect(
      result.warnings.some((w) => w.code === "DUPLICATE_SOURCE_FEED_IDENTITY"),
    ).toBe(true);
    const severityRank = { fatal: 0, error: 1, warning: 2 } as const;
    for (let index = 1; index < result.diagnostics.length; index += 1) {
      const previous = result.diagnostics[index - 1]!;
      const current = result.diagnostics[index]!;
      const previousRank = severityRank[previous.severity];
      const currentRank = severityRank[current.severity];
      if (previousRank === currentRank) {
        expect(previous.code.localeCompare(current.code)).toBeLessThanOrEqual(0);
      } else {
        expect(previousRank).toBeLessThan(currentRank);
      }
    }
  });

  it("includes metadata on failure with the request identity and computed completeness", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ dryMatter: { status: "missing" } }),
          ),
        ],
        { quantityBasis: "kgDMPerDay" } satisfies FormulationSettings,
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.normalized).toBeNull();
    expect(result.metadata.completeness).toBe("partial");
    expect(result.metadata.requestId).toBe("req-normalization-test");
    expect(result.metadata.declaredQuantityBasis).toBe("kgDMPerDay");
    expect(result.metadata.quantityBasisDeclared).toBe(true);
    expect(result.stoppedAtCode).toBeDefined();
  });
});