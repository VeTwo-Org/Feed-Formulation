//==========================================================================================//
//  Formulation Domain — Phase 04 Identity and Duplicate Tests                            //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import type { HorseRequirementsAdapterResult } from "../../../calc/formulation/types";
import {
  missingDescriptor,
  realClassifiedFeed,
  realHorseResult,
  requestInput,
  selection,
  syntheticFeed,
  syntheticFeedWithIdentity,
} from "./helpers";

const horse = realHorseResult(500);
const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");
const oats = realClassifiedFeed("oats_grain");

function assemble(
  feeds: ReadonlyArray<{ itemId: string; feed: ClassifiedFeedRecord }>,
  horseResult: HorseRequirementsAdapterResult = horse,
) {
  return assembleFormulationRequest(requestInput(horseResult, feeds));
}

describe("Phase 04 — selected item identity", () => {
  it("rejects duplicate selected item ids", () => {
    const result = assemble([
      selection("same", alfalfa),
      selection("same", oats),
    ]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "DUPLICATE_SELECTED_ITEM_ID",
      severity: "fatal",
      fieldPath: "selectedFeeds[1].itemId",
    });
    expect(result.diagnostics[0]?.message).toContain("indices 0 and 1");
  });

  it("rejects blank and non-string selected item ids", () => {
    for (const itemId of ["", "   ", 7 as unknown as string]) {
      const result = assemble([selection(itemId, alfalfa)]);
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.diagnostics[0]).toMatchObject({
        code: "INVALID_SELECTED_ITEM_ID",
        fieldPath: "selectedFeeds[0].itemId",
      });
    }
  });
});

describe("Phase 04 — source feed identity and namespaces", () => {
  it("preserves repeated selection of the same source feed as an explicit warning", () => {
    const result = assemble([
      selection("first", alfalfa),
      selection("second", alfalfa),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("complete");
    expect(result.request.selectedFeeds).toHaveLength(2);
    expect(result.request.selectedFeeds.map((entry) => entry.itemId)).toEqual([
      "first",
      "second",
    ]);
    expect(
      result.request.selectedFeeds.map((entry) => entry.feed.identity.feedId),
    ).toEqual(["alfalfa_hay_early_bloom", "alfalfa_hay_early_bloom"]);
    expect(result.request.diagnostics).toHaveLength(1);
    expect(result.request.diagnostics[0]).toMatchObject({
      code: "DUPLICATE_SOURCE_FEED_IDENTITY",
      severity: "warning",
      fieldPath: "selectedFeeds[0].feed.identity",
    });
  });

  it("rejects distinct records claiming the same scoped identity", () => {
    const first = syntheticFeedWithIdentity(
      {
        feedId: "shared_feed",
        displayName: "Shared Feed One",
        speciesScope: "horse",
        sourceDataset: "data/horse/feeds.json",
        sourceRef: "data/horse/feeds.json",
      },
      { cp: { ...firstDescriptor(10) } },
    );
    const second = syntheticFeedWithIdentity(
      {
        feedId: "shared_feed",
        displayName: "Shared Feed Two",
        speciesScope: "horse",
        sourceDataset: "data/horse/feeds.json",
        sourceRef: "data/horse/feeds.json",
      },
      { cp: firstDescriptor(11) },
    );

    const result = assemble([
      selection("item-a", first),
      selection("item-b", second),
    ]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "CONFLICTING_SOURCE_FEED_IDENTITY",
      severity: "fatal",
    });
  });

  it("distinguishes the same feed id in different source namespaces", () => {
    const horseFeed = syntheticFeedWithIdentity({
      feedId: "shared_id",
      displayName: "Horse Feed",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    });
    const sharedFeed = syntheticFeedWithIdentity({
      feedId: "shared_id",
      displayName: "Shared Feed",
      speciesScope: "shared",
      sourceDataset: "data/shared/feeds.json",
      sourceRef: "data/shared/feeds.json",
    });

    const result = assemble([
      selection("horse-item", horseFeed),
      selection("shared-item", sharedFeed),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("complete");
    expect(result.request.selectedFeeds).toHaveLength(2);
    expect(
      new Set(
        result.request.selectedFeeds.map(
          (entry) => entry.feed.identity.sourceDataset,
        ),
      ),
    ).toEqual(new Set(["data/horse/feeds.json", "data/shared/feeds.json"]));
    expect(result.request.diagnostics).toHaveLength(1);
    expect(result.request.diagnostics[0]).toMatchObject({
      code: "FEED_ID_SHARED_ACROSS_NAMESPACES",
      severity: "warning",
    });
  });

  it("treats identical display names with different ids as distinct feeds", () => {
    const first = syntheticFeedWithIdentity({
      feedId: "feed_a",
      displayName: "Same Name",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    });
    const second = syntheticFeedWithIdentity({
      feedId: "feed_b",
      displayName: "Same Name",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    });

    const result = assemble([
      selection("item-a", first),
      selection("item-b", second),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("complete");
    expect(result.request.diagnostics).toEqual([]);
  });

  it("rejects an invalid source feed identity", () => {
    for (const identity of [
      {
        feedId: "",
        displayName: "Empty",
        speciesScope: "horse",
        sourceDataset: "data/horse/feeds.json",
        sourceRef: "data/horse/feeds.json",
      },
      {
        feedId: "feed",
        displayName: "No Dataset",
        speciesScope: "horse",
        sourceDataset: "",
        sourceRef: "data/horse/feeds.json",
      },
      {
        feedId: "feed",
        displayName: "No Scope",
        speciesScope: "",
        sourceDataset: "data/horse/feeds.json",
        sourceRef: "data/horse/feeds.json",
      },
    ]) {
      const result = assemble([
        selection("item-0", syntheticFeedWithIdentity(identity)),
      ]);
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.diagnostics[0]).toMatchObject({
        code: "INVALID_SOURCE_FEED_IDENTITY",
        fieldPath: "selectedFeeds[0].feed.identity",
      });
    }
  });

  it("rejects a missing feed source reference", () => {
    const feed = syntheticFeedWithIdentity({
      feedId: "no_ref",
      displayName: "No Reference",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "",
    });

    const result = assemble([selection("item-0", feed)]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "MISSING_FEED_SOURCE_REFERENCE",
      fieldPath: "selectedFeeds[0].feed.identity.sourceRef",
      feedId: "no_ref",
    });
  });

  it("reports duplicate item id plus conflicting diagnostics without losing them", () => {
    const unresolved = syntheticFeed({
      classification: { status: "unknown", diagnostics: [] },
      cp: missingDescriptor(),
    });
    const invalidIdentity = syntheticFeedWithIdentity({
      feedId: "",
      displayName: "Invalid",
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    });

    const result = assemble([
      selection("same", alfalfa),
      selection("same", unresolved),
      selection("third", invalidIdentity),
    ]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
    expect(codes).toContain("DUPLICATE_SELECTED_ITEM_ID");
    expect(codes).toContain("INVALID_SOURCE_FEED_IDENTITY");
    expect(codes).toContain("UNRESOLVED_FEED_CLASSIFICATION");
    expect(codes).toContain("MISSING_FEED_CP_ANALYSIS");
    expect(result.diagnostics.length).toBeGreaterThanOrEqual(4);
  });
});

function firstDescriptor(value: number) {
  return {
    status: "present" as const,
    value,
    unit: "%",
    basis: "asFed" as const,
    fieldPath: "cp",
    source: "data/horse/feeds.json",
  };
}
