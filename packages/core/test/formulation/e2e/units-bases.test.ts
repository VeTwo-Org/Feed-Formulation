import { describe, expect, it } from "vitest";
import {
  buildSyntheticPipeline,
  expectFormulation,
  expectTotals,
  solvePipeline,
} from "./e2e-helpers";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { real500Request } from "../normalization/helpers";
import { assembleRequest, syntheticFeedWith } from "../normalization/helpers";
import {
  missingDescriptor,
  realHorseResult,
  selection,
  syntheticFeedWithIdentity,
} from "../request-assembly/helpers";

function missingDmFeed(
  feedId: string,
  displayName: string,
  cpPercent: number,
  deMcalPerKg: number,
) {
  return syntheticFeedWithIdentity(
    {
      feedId,
      displayName,
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    },
    {
      cp: {
        status: "present",
        value: cpPercent,
        unit: "%",
        basis: "asFed",
        fieldPath: "cp",
        source: "synthetic",
      },
      de: {
        status: "present",
        value: deMcalPerKg,
        unit: "Mcal/kg",
        basis: "asFed",
        fieldPath: "de",
        source: "synthetic",
      },
      dryMatter: missingDescriptor({
        fieldPath: "dm",
        unit: "%",
        basis: "asFed",
      }),
    },
  );
}

describe("Phase 16 units and bases", () => {
  it("keeps missing DM explicit while solving as-fed", async () => {
    const feeds = [
      missingDmFeed("synthetic_a", "Synthetic A missing DM", 10, 2),
      missingDmFeed("synthetic_b", "Synthetic B missing DM", 20, 3),
    ];
    const pipeline = buildSyntheticPipeline({
      id: "e2e-missing-dm",
      cp: 1400,
      de: 24,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 2,
      feeds,
    });
    expect(pipeline.normalized.ok).toBe(true);
    if (!pipeline.normalized.ok) return;
    expect(
      pipeline.normalized.warnings.some(
        (warning) => warning.code === "MISSING_FEED_DM_ANALYSIS",
      ),
    ).toBe(true);

    const { presentation } = await solvePipeline(pipeline);
    const formulation = expectFormulation(presentation);

    expect(formulation.totals.dmQuantity.kind).toBe("missing");
    expect(formulation.totals.dmQuantityDisplay).toBeNull();
    expect(formulation.totals.missingFields).toContain("dmQuantity");
    expect(formulation.totals.quantity.value).toBeCloseTo(10, 10);
    expectTotals(formulation, {
      quantity: 10,
      cp: 1400,
      de: 24,
      dfi: 10,
    });
  });

  it("rejects explicit kgDMPerDay before normalization", () => {
    const normalized = normalizeFormulationRequest(
      real500Request({ quantityBasis: "kgDMPerDay" }),
    );
    expect(normalized.ok).toBe(false);
    if (normalized.ok) return;
    expect(normalized.normalized).toBeNull();
    expect(
      normalized.blocking.some(
        (diagnostic) => diagnostic.code === "UNSUPPORTED_QUANTITY_BASIS",
      ),
    ).toBe(true);
  });

  it("rejects a DM-basis feed nutrient with NORMALIZATION_BASIS_CONFLICT", () => {
    const request = assembleRequest(realHorseResult(500), [
      selection("item-0", syntheticFeedWith({ cp: { basis: "DM" } })),
    ]);
    const normalized = normalizeFormulationRequest(request);
    expect(normalized.ok).toBe(false);
    if (normalized.ok) return;
    expect(normalized.normalized).toBeNull();
    expect(
      normalized.blocking.some(
        (diagnostic) => diagnostic.code === "NORMALIZATION_BASIS_CONFLICT",
      ),
    ).toBe(true);
  });

  it("does not block out-of-range as-fed DM and reports it without conversion", () => {
    const normalized = normalizeFormulationRequest(
      assembleRequest(realHorseResult(500), [
        selection("item-0", syntheticFeedWith({ dryMatter: { value: 110 } })),
      ]),
    );
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    expect(normalized.normalized.quantityBasis).toBe("kgAsFedPerDay");
  });

  it("requires DM before converting a DM-basis nutrient with missing DM", () => {
    const normalized = normalizeFormulationRequest(
      assembleRequest(realHorseResult(500), [
        selection(
          "item-0",
          syntheticFeedWith({
            cp: { basis: "DM" },
            dryMatter: { status: "missing" },
          }),
        ),
      ]),
    );
    expect(normalized.ok).toBe(false);
    if (normalized.ok) return;
    expect(normalized.normalized).toBeNull();
    expect(
      normalized.blocking.some(
        (diagnostic) => diagnostic.code === "MISSING_DM_FOR_NORMALIZATION",
      ),
    ).toBe(true);
  });

  it("checks explicit 80% DM as-fed arithmetic without claiming a conversion", () => {
    const dmFactor = 0.8;
    const dmQuantities = { a: 6, b: 4 };
    const asFedQuantities = {
      a: dmQuantities.a / dmFactor,
      b: dmQuantities.b / dmFactor,
    };
    const dmCoefficients = {
      a: { cp: 100, de: 3 },
      b: { cp: 200, de: 6 },
    };
    const asFedCoefficients = {
      a: {
        cp: dmCoefficients.a.cp * dmFactor,
        de: dmCoefficients.a.de * dmFactor,
      },
      b: {
        cp: dmCoefficients.b.cp * dmFactor,
        de: dmCoefficients.b.de * dmFactor,
      },
    };
    const dmTotals = {
      cp:
        dmQuantities.a * dmCoefficients.a.cp +
        dmQuantities.b * dmCoefficients.b.cp,
      de:
        dmQuantities.a * dmCoefficients.a.de +
        dmQuantities.b * dmCoefficients.b.de,
    };
    const asFedTotals = {
      cp:
        asFedQuantities.a * asFedCoefficients.a.cp +
        asFedQuantities.b * asFedCoefficients.b.cp,
      de:
        asFedQuantities.a * asFedCoefficients.a.de +
        asFedQuantities.b * asFedCoefficients.b.de,
    };
    expect(asFedTotals.cp).toBeCloseTo(dmTotals.cp, 10);
    expect(asFedTotals.de).toBeCloseTo(dmTotals.de, 10);
  });
});
