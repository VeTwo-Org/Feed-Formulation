//==========================================================================================//
//  Formulation Domain — Phase 04 Immutability and Snapshot Integrity Tests               //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import {
  classifyFeedRecord,
  loadFeeds,
} from "../../../calc/formulation/classification";
import type { HorseRequirementsAdapterResult } from "../../../calc/formulation/types";
import {
  realClassifiedFeed,
  realHorseResult,
  requestInput,
  selection,
} from "./helpers";

function mutableHorseCopy(): HorseRequirementsAdapterResult {
  return structuredClone(
    realHorseResult(500),
  ) as HorseRequirementsAdapterResult;
}

describe("Phase 04 — immutability and snapshot integrity", () => {
  it("does not mutate any input object, array, or nested value", () => {
    const horse = mutableHorseCopy();
    const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");
    const feeds = [selection("item-0", alfalfa)];
    const settings = { quantityBasis: "kgDMPerDay" as const };
    const input = requestInput(horse, feeds, { settings });
    const before = structuredClone(input);

    const result = assembleFormulationRequest(input);

    expect(result.ok).toBe(true);
    expect(input).toEqual(before);
    expect(feeds[0]?.itemId).toBe("item-0");
    expect(feeds).toHaveLength(1);
  });

  it("does not freeze caller-owned objects", () => {
    const horse = mutableHorseCopy();
    const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");
    const feeds = [selection("item-0", alfalfa)];
    const settings = { quantityBasis: "kgDMPerDay" as const };

    assembleFormulationRequest(requestInput(horse, feeds, { settings }));

    expect(Object.isFrozen(horse)).toBe(false);
    expect(Object.isFrozen(horse.snapshot)).toBe(false);
    expect(Object.isFrozen(alfalfa)).toBe(false);
    expect(Object.isFrozen(alfalfa.cp)).toBe(false);
    expect(Object.isFrozen(feeds)).toBe(false);
    expect(Object.isFrozen(settings)).toBe(false);
  });

  it("creates a request independent of later caller-owned mutation", () => {
    const horse = mutableHorseCopy();
    const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");
    const feeds = [selection("item-0", alfalfa)];
    const settings = { quantityBasis: "kgDMPerDay" as const };
    const input = requestInput(horse, feeds, { settings });

    const result = assembleFormulationRequest(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    alfalfa.cp.value = 999;
    alfalfa.identity.feedId = "mutated_feed";
    feeds.push(selection("item-1", alfalfa));
    horse.snapshot.cp.value = 1;
    settings.quantityBasis = "kgAsFedPerDay";

    expect(result.request.selectedFeeds).toHaveLength(1);
    expect(result.request.selectedFeeds[0]?.feed.cp.value).toBe(18);
    expect(result.request.selectedFeeds[0]?.feed.identity.feedId).toBe(
      "alfalfa_hay_early_bloom",
    );
    expect(result.request.horse.snapshot.cp.value).toBe(630);
    expect(result.request.horse.diagnostics).toHaveLength(0);
    expect(result.request.settings?.quantityBasis).toBe("kgDMPerDay");
  });

  it("freezes the assembled request and all nested snapshots", () => {
    const horse = mutableHorseCopy();
    const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");
    const settings = { quantityBasis: "kgDMPerDay" as const };

    const result = assembleFormulationRequest(
      requestInput(horse, [selection("item-0", alfalfa)], { settings }),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(Object.isFrozen(result.request)).toBe(true);
    expect(Object.isFrozen(result.request.selectedFeeds)).toBe(true);
    expect(Object.isFrozen(result.request.selectedFeeds[0])).toBe(true);
    expect(Object.isFrozen(result.request.selectedFeeds[0]?.feed)).toBe(true);
    expect(
      Object.isFrozen(result.request.selectedFeeds[0]?.feed.identity),
    ).toBe(true);
    expect(
      Object.isFrozen(result.request.selectedFeeds[0]?.feed.classification),
    ).toBe(true);
    expect(Object.isFrozen(result.request.selectedFeeds[0]?.feed.cp)).toBe(
      true,
    );
    expect(Object.isFrozen(result.request.selectedFeeds[0]?.feed.de)).toBe(
      true,
    );
    expect(
      Object.isFrozen(result.request.selectedFeeds[0]?.feed.dryMatter),
    ).toBe(true);
    expect(Object.isFrozen(result.request.horse)).toBe(true);
    expect(Object.isFrozen(result.request.horse.snapshot)).toBe(true);
    expect(Object.isFrozen(result.request.horse.snapshot.cp)).toBe(true);
    expect(Object.isFrozen(result.request.horse.diagnostics)).toBe(true);
    expect(Object.isFrozen(result.request.diagnostics)).toBe(true);
    expect(Object.isFrozen(result.request.settings)).toBe(true);
  });

  it("does not mutate the first output when reassembling the same inputs", () => {
    const horse = mutableHorseCopy();
    const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");
    const feeds = [selection("item-0", alfalfa)];
    const input = requestInput(horse, feeds);

    const first = assembleFormulationRequest(input);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const firstSnapshot = structuredClone(first.request);

    const second = assembleFormulationRequest(input);
    expect(second.ok).toBe(true);
    if (!second.ok) return;

    expect(first.request).toEqual(firstSnapshot);
    expect(second.request).toEqual(firstSnapshot);

    alfalfa.cp.value = 123;
    const third = assembleFormulationRequest(input);
    expect(third.ok).toBe(true);
    if (!third.ok) return;
    expect(first.request.selectedFeeds[0]?.feed.cp.value).toBe(18);
    expect(third.request.selectedFeeds[0]?.feed.cp.value).toBe(123);
  });

  it("does not modify source datasets or feed records", () => {
    const feeds = realClassifiedFeedsForTest();
    const snapshot = structuredClone(feeds);
    const result = assembleFormulationRequest(
      requestInput(
        mutableHorseCopy(),
        feeds.map((feed, index) => selection(`item-${index}`, feed)),
      ),
    );

    expect(result.ok).toBe(true);
    expect(feeds).toEqual(snapshot);
  });
});

function realClassifiedFeedsForTest(): ReturnType<typeof realClassifiedFeed>[] {
  return loadFeeds().map(classifyFeedRecord);
}
