//==========================================================================================//
//  Formulation Domain — Phase 06 Diagnostic/Message Tests                                  //
//  New code semantics, severity, and deterministic failure reporting.                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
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

describe("Phase 06 diagnostics and messages", () => {
  it("marks omitted basis as a non-blocking warning", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const warning = result.warnings.find(
      (entry) => entry.code === "QUANTITY_BASIS_NOT_DECLARED",
    );
    expect(warning).toBeDefined();
    expect(warning!.severity).toBe("warning");
    expect(warning!.blocksProgression).toBe(false);
    expect(warning!.fieldPath).toBe("settings.quantityBasis");
    expect(
      result.diagnostics.some(
        (entry) => entry.code === "QUANTITY_BASIS_NOT_DECLARED",
      ),
    ).toBe(true);
  });

  it("explains kgDMPerDay deferral", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            realClassifiedFeed("alfalfa_hay_early_bloom"),
          ),
        ],
        { quantityBasis: "kgDMPerDay" },
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    const entry = result.blocking.find(
      (item) => item.code === "UNSUPPORTED_QUANTITY_BASIS",
    );
    expect(entry).toBeDefined();
    expect(entry!.message).toContain("kgDMPerDay");
    expect(entry!.message).toContain("deferred");
    expect(entry!.fieldPath).toBe("settings.quantityBasis");
  });

  it("explains missing DM for conversion", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({
              cp: { basis: "DM" },
              dryMatter: { status: "missing" },
            }),
          ),
        ],
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    const entry = result.blocking.find(
      (item) => item.code === "MISSING_DM_FOR_NORMALIZATION",
    );
    expect(entry).toBeDefined();
    expect(entry!.message).toContain("DM");
    expect(entry!.message).toContain("missing");
  });

  it("explains DM-basis conflict for as-fed output", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection("item-0", syntheticFeedWith({ cp: { basis: "DM" } })),
        ],
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    const entry = result.blocking.find(
      (item) => item.code === "NORMALIZATION_BASIS_CONFLICT",
    );
    expect(entry).toBeDefined();
    expect(entry!.message).toContain("as-fed");
    expect(entry!.message).toContain("deferred");
  });

  it("reports the first blocking code as stoppedAtCode and includes warnings", () => {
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
        { quantityBasis: "kgDMPerDay" },
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.length).toBeGreaterThan(0);
    expect(result.stoppedAtCode).toBe(result.blocking[0]!.code);
    expect(result.warnings.some((w) => w.code === "DUPLICATE_SOURCE_FEED_IDENTITY")).toBe(
      true,
    );
    expect(result.stoppedEarly).toBe(false);
  });

  it("keeps failure diagnostics deduped and deterministically ordered", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ cp: { status: "missing" } }),
          ),
        ],
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    const codes = result.diagnostics.map((entry) => entry.code);
    expect(new Set(codes)).toHaveLength(codes.length);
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

  it("never emits info-severity entries on success or failure", () => {
    for (const request of [
      real500Request(),
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ cp: { status: "missing" } }),
          ),
        ],
      ),
    ]) {
      const result = normalizeFormulationRequest(request);
      for (const entry of result.diagnostics) {
        expect(entry.severity).not.toBe("info");
      }
    }
  });
});