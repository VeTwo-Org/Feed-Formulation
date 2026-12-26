//==========================================================================================//
//  Formulation Domain — Phase 06 Feed-Level Normalization Tests                            //
//  Unit compatibility, descriptor statuses, classification, identity, and ordering.        //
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
  syntheticFeedWith,
} from "./helpers";

describe("Phase 06 feed-level normalization", () => {
  it("converts compatible DE units (MJ/kg) without a hard-coded factor", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ de: { value: 4.184, unit: "MJ/kg" } }),
          ),
        ],
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.deCoefficients[0]!.value).toBeCloseTo(1, 3);
    expect(result.normalized.deCoefficients[0]!.unit).toBe("Mcal/kg");
    expect(
      result.normalized.traceability.find(
        (entry) => entry.fieldPath === "selectedFeeds[0].feed.de",
      )?.transform,
    ).toBe("as-fed MJ/kg → Mcal/kg as-fed");
  });

  it("accepts g/kg CP as an as-fed passthrough", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ cp: { value: 180, unit: "g/kg" } }),
          ),
        ],
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.cpCoefficients[0]!.value).toBe(180);
    expect(
      result.normalized.traceability.find(
        (entry) => entry.fieldPath === "selectedFeeds[0].feed.cp",
      )?.transform,
    ).toBe("as-fed CP passthrough");
  });

  it("rejects invalid and ambiguous feed descriptors with Phase 05 codes", () => {
    const invalid = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection("item-0", syntheticFeedWith({ cp: { status: "invalid" } })),
        ],
      ),
    );
    expect(invalid.ok).toBe(false);
    if (invalid.ok) return;
    expect(
      invalid.blocking.some((b) => b.code === "INVALID_FEED_NUTRIENT_ANALYSIS"),
    ).toBe(true);

    const ambiguous = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({ de: { status: "ambiguous" } }),
          ),
        ],
      ),
    );
    expect(ambiguous.ok).toBe(false);
    if (ambiguous.ok) return;
    expect(
      ambiguous.blocking.some(
        (b) => b.code === "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
      ),
    ).toBe(true);
  });

  it("rejects unresolved feed classification", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection(
            "item-0",
            syntheticFeedWith({
              classification: { status: "unknown", diagnostics: [] },
            }),
          ),
        ],
      ),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some((b) => b.code === "UNRESOLVED_FEED_CLASSIFICATION"),
    ).toBe(true);
  });

  it("preserves scoped source identity and warns on shared feed ids across namespaces", () => {
    const base = realClassifiedFeed("oats_grain");
    const otherNamespace = {
      ...base,
      identity: { ...base.identity, sourceDataset: "data/shared/feeds.json" },
    };
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection("item-0", base),
          selection("item-1", otherNamespace),
        ],
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.feeds.map((feed) => feed.feedId)).toEqual([
      "oats_grain",
      "oats_grain",
    ]);
    expect(
      result.normalized.cpCoefficients.every(
        (coefficient) => coefficient.traceability.feedId === "oats_grain",
      ),
    ).toBe(true);
    expect(
      result.normalized.deCoefficients.every(
        (coefficient) => coefficient.traceability.feedId === "oats_grain",
      ),
    ).toBe(true);
    expect(
      result.warnings.some((w) => w.code === "FEED_ID_SHARED_ACROSS_NAMESPACES"),
    ).toBe(true);
  });

  it("blocks conflicting scoped identities for the same feed id", () => {
    const baseRequest = assembleRequest(
      realHorseResult(500),
      [
        selection("item-0", realClassifiedFeed("oats_grain")),
        selection("item-1", realClassifiedFeed("oats_grain")),
      ],
    );
    const conflictingRequest = {
      ...baseRequest,
      selectedFeeds: baseRequest.selectedFeeds.map((entry, index) =>
        index === 1
          ? {
              ...entry,
              feed: {
                ...entry.feed,
                cp: { ...entry.feed.cp, value: entry.feed.cp.value! + 1 },
              },
            }
          : entry,
      ),
    };
    const result = normalizeFormulationRequest(conflictingRequest);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some(
        (b) => b.code === "CONFLICTING_SOURCE_FEED_IDENTITY",
      ),
    ).toBe(true);
  });

  it("preserves request order, count, and display names without enrichment", () => {
    const result = normalizeFormulationRequest(
      assembleRequest(
        realHorseResult(500),
        [
          selection("item-z", realClassifiedFeed("oats_grain")),
          selection("item-a", realClassifiedFeed("alfalfa_hay_early_bloom")),
          selection("item-m", realClassifiedFeed("limestone")),
        ],
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.feeds.map((feed) => feed.itemId)).toEqual([
      "item-z",
      "item-a",
      "item-m",
    ]);
    expect(result.normalized.feeds.map((feed) => feed.feedId)).toEqual([
      "oats_grain",
      "alfalfa_hay_early_bloom",
      "limestone",
    ]);
    expect(
      result.normalized.feeds.every((feed) => feed.displayName !== undefined),
    ).toBe(true);
    expect(result.normalized.cpCoefficients).toHaveLength(3);
    expect(result.normalized.deCoefficients).toHaveLength(3);
  });
});