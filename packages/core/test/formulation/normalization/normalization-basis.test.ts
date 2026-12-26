//==========================================================================================//
//  Formulation Domain — Phase 06 Basis/DM/Failure Tests                                    //
//  Omitted vs explicit basis, kgDMPerDay deferral, DM policy, and blocking cases.          //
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

const DM_BASIS: FormulationSettings = { quantityBasis: "kgDMPerDay" };

describe("Phase 06 basis and DM policy", () => {
  it("uses as-fed when settings are omitted and warns", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized?.quantityBasis).toBe("kgAsFedPerDay");
    expect(result.metadata.declaredQuantityBasis).toBeUndefined();
    expect(result.metadata.quantityBasisDeclared).toBe(false);
    expect(
      result.warnings.some((w) => w.code === "QUANTITY_BASIS_NOT_DECLARED"),
    ).toBe(true);
  });

  it("accepts explicit as-fed without a basis warning", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            realClassifiedFeed("alfalfa_hay_early_bloom"),
          ),
        ],
        { quantityBasis: "kgAsFedPerDay" },
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.metadata.declaredQuantityBasis).toBe("kgAsFedPerDay");
    expect(
      result.warnings.some((w) => w.code === "QUANTITY_BASIS_NOT_DECLARED"),
    ).toBe(false);
  });

  it("rejects kgDMPerDay with no normalized output", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            realClassifiedFeed("alfalfa_hay_early_bloom"),
          ),
          selection("item-1", realClassifiedFeed("oats_grain")),
        ],
        DM_BASIS,
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.normalized).toBeNull();
    expect(result.blocking.some((b) => b.code === "UNSUPPORTED_QUANTITY_BASIS")).toBe(
      true,
    );
    expect(result.stoppedAtCode).toBe("UNSUPPORTED_QUANTITY_BASIS");
  });

  it("allows missing DM as a warning for as-fed but not DM basis", () => {
    const asFed = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ dryMatter: { status: "missing" } }),
          ),
        ],
      ),
    );
    expect(asFed.ok).toBe(true);
    if (asFed.ok) {
      expect(
        asFed.warnings.some((w) => w.code === "MISSING_FEED_DM_ANALYSIS"),
      ).toBe(true);
    }

    const dmBasis = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ dryMatter: { status: "missing" } }),
          ),
        ],
        DM_BASIS,
      ),
    );
    expect(dmBasis.ok).toBe(false);
    if (dmBasis.ok) return;
    expect(
      dmBasis.blocking.some((b) => b.code === "MISSING_FEED_DM_ANALYSIS"),
    ).toBe(true);
  });

  it("allows zero DM for mineral feeds on the as-fed basis", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const limestone = result.normalized.feeds.find(
      (feed) => feed.feedId === "limestone",
    );
    expect(limestone).toBeDefined();
    expect(
      result.normalized.cpCoefficients.find(
        (coefficient) => coefficient.itemId === "item-2",
      )?.value,
    ).toBe(0);
  });

  it("rejects missing CP/DE and DFI with Phase 05 blocking codes", () => {
    const missingCp = normalizeFormulationRequest(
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
    expect(missingCp.ok).toBe(false);
    if (missingCp.ok) return;
    expect(
      missingCp.blocking.some((b) => b.code === "MISSING_FEED_CP_ANALYSIS"),
    ).toBe(true);

    const missingDe = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ de: { status: "missing" } }),
          ),
        ],
      ),
    );
    expect(missingDe.ok).toBe(false);
    if (missingDe.ok) return;
    expect(
      missingDe.blocking.some((b) => b.code === "MISSING_FEED_DE_ANALYSIS"),
    ).toBe(true);

    const valid = real500Request();
    const missingDfi = normalizeFormulationRequest({
      ...valid,
      horse: {
        ...valid.horse,
        snapshot: {
          ...valid.horse.snapshot,
          dfiLower: { kind: "missing" },
        },
      },
    } as never);
    expect(missingDfi.ok).toBe(false);
    if (missingDfi.ok) return;
    expect(
      missingDfi.blocking.some((b) => b.code === "UNRESOLVED_DFI_LOWER"),
    ).toBe(true);
  });

  it("rejects non-finite CP and incompatible units", () => {
    const nonFinite = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ cp: { value: Number.POSITIVE_INFINITY } }),
          ),
        ],
      ),
    );
    expect(nonFinite.ok).toBe(false);
    if (nonFinite.ok) return;
    expect(
      nonFinite.blocking.some(
        (b) =>
          b.code === "INVALID_FEED_NUTRIENT_ANALYSIS" ||
          b.code === "INVALID_FEED_DM_VALUE",
      ),
    ).toBe(true);

    const badUnit = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ cp: { unit: "Mcal" } }),
          ),
        ],
      ),
    );
    expect(badUnit.ok).toBe(false);
    if (badUnit.ok) return;
    expect(
      badUnit.blocking.some((b) => b.code === "INCOMPATIBLE_UNIT_CONVERSION"),
    ).toBe(true);
  });

  it("rejects a DM-basis CP descriptor with valid DM (deferred conversion)", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ cp: { basis: "DM" } }),
          ),
        ],
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.normalized).toBeNull();
    expect(
      result.blocking.some((b) => b.code === "NORMALIZATION_BASIS_CONFLICT"),
    ).toBe(true);
  });

  it("rejects a DM-basis CP descriptor with missing DM", () => {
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
    expect(
      result.blocking.some((b) => b.code === "MISSING_DM_FOR_NORMALIZATION"),
    ).toBe(true);
  });

  it("does not treat out-of-range DM as blocking for as-fed", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ dryMatter: { value: 110 } }),
          ),
        ],
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.quantityBasis).toBe("kgAsFedPerDay");
  });
});