//==========================================================================================//
//  Formulation Domain — Feed Selection Fixtures & Tests (Phase 01)                         //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type { FeedAnalysis, FeedReference } from "../../calc/formulation";

// -----------------------------------------------------------------------------
// Fixtures.
// -----------------------------------------------------------------------------

const alfalfa: FeedReference = {
  feedId: "alfalfa_hay_early_bloom",
  displayName: "Alfalfa Hay, Early Bloom",
  speciesScope: "horse",
  classification: "roughage",
  sourceRef: "data/horse/feeds.json",
};

const barley: FeedReference = {
  feedId: "barley_grain",
  displayName: "Barley Grain",
  speciesScope: "horse",
  classification: "energy",
  sourceRef: "data/horse/feeds.json",
};

const sameNameDifferentId: FeedReference = {
  feedId: "corn_duplicate_id",
  displayName: "Corn",
  speciesScope: "horse",
  classification: "energy",
};

function analysis(
  feedId: string,
  overrides?: Partial<FeedAnalysis>,
): FeedAnalysis {
  return {
    feedId,
    cp: { kind: "present", value: 180, unit: "g/kg DM", basis: "DM" },
    de: { kind: "present", value: 2.24, unit: "Mcal/kg DM", basis: "DM" },
    ...overrides,
  };
}

// -----------------------------------------------------------------------------
// One selected feed.
// -----------------------------------------------------------------------------

describe("Feed selection — one selected feed", () => {
  it("represents a single selected feed", () => {
    const feeds = [alfalfa];
    expect(feeds).toHaveLength(1);
    expect(feeds[0].feedId).toBe("alfalfa_hay_early_bloom");
  });
});

// -----------------------------------------------------------------------------
// Multiple selected feeds.
// -----------------------------------------------------------------------------

describe("Feed selection — multiple selected feeds", () => {
  it("represents multiple selected feeds", () => {
    const feeds = [alfalfa, barley];
    expect(feeds).toHaveLength(2);
    expect(feeds.map((f) => f.feedId)).toEqual([
      "alfalfa_hay_early_bloom",
      "barley_grain",
    ]);
  });
});

// -----------------------------------------------------------------------------
// Duplicate IDs.
// -----------------------------------------------------------------------------

describe("Feed selection — duplicate IDs", () => {
  it("detects duplicate feed ids in a selection", () => {
    const feeds = [alfalfa, { ...alfalfa }];
    const ids = feeds.map((f) => f.feedId);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    expect(duplicates).toEqual(["alfalfa_hay_early_bloom"]);
  });
});

// -----------------------------------------------------------------------------
// Same display name different IDs.
// -----------------------------------------------------------------------------

describe("Feed selection — same display name different IDs", () => {
  it("distinguishes feeds by id, not display name", () => {
    const feeds = [
      sameNameDifferentId,
      { ...sameNameDifferentId, feedId: "corn_grain" },
    ];
    expect(feeds[0].feedId).not.toBe(feeds[1].feedId);
    expect(feeds[0].displayName).toBe(feeds[1].displayName);
  });
});

// -----------------------------------------------------------------------------
// Unknown ID.
// -----------------------------------------------------------------------------

describe("Feed selection — unknown ID", () => {
  it("represents an unknown feed id", () => {
    const unknown: FeedReference = {
      feedId: "does_not_exist",
      speciesScope: "horse",
      classification: "roughage",
    };
    expect(unknown.feedId).toBe("does_not_exist");
  });
});

// -----------------------------------------------------------------------------
// Missing classification.
// -----------------------------------------------------------------------------

describe("Feed selection — missing classification", () => {
  it("represents a feed with missing classification", () => {
    const feed: FeedReference = {
      feedId: "unclassified_feed",
      speciesScope: "horse",
      classification: "",
    };
    expect(feed.classification).toBe("");
  });
});

// -----------------------------------------------------------------------------
// Missing CP.
// -----------------------------------------------------------------------------

describe("Feed selection — missing CP", () => {
  it("represents missing CP analysis explicitly", () => {
    const a: FeedAnalysis = {
      feedId: "alfalfa_hay_early_bloom",
      cp: { kind: "missing" },
      de: { kind: "present", value: 2.24, unit: "Mcal/kg DM", basis: "DM" },
    };
    expect(a.cp.kind).toBe("missing");
    expect(a.de.kind).toBe("present");
  });
});

// -----------------------------------------------------------------------------
// Missing DE.
// -----------------------------------------------------------------------------

describe("Feed selection — missing DE", () => {
  it("represents missing DE analysis explicitly", () => {
    const a: FeedAnalysis = {
      feedId: "alfalfa_hay_early_bloom",
      cp: { kind: "present", value: 180, unit: "g/kg DM", basis: "DM" },
      de: { kind: "missing" },
    };
    expect(a.de.kind).toBe("missing");
  });
});

// -----------------------------------------------------------------------------
// Valid zero analysis.
// -----------------------------------------------------------------------------

describe("Feed selection — valid zero analysis", () => {
  it("keeps numeric zero distinguishable from missing", () => {
    const zeroLys: FeedAnalysis = {
      feedId: "barley_grain",
      cp: { kind: "present", value: 0, unit: "g/kg DM", basis: "DM" },
      de: { kind: "present", value: 3.26, unit: "Mcal/kg DM", basis: "DM" },
    };
    expect(zeroLys.cp.kind).toBe("present");
    expect(zeroLys.cp.value).toBe(0);
  });
});

// -----------------------------------------------------------------------------
// Mixed analysis bases.
// -----------------------------------------------------------------------------

describe("Feed selection — mixed analysis bases", () => {
  it("represents feeds with mixed CP/DE bases", () => {
    const dmBased: FeedAnalysis = {
      feedId: "feed_a",
      cp: { kind: "present", value: 180, unit: "g/kg DM", basis: "DM" },
      de: { kind: "present", value: 2.24, unit: "Mcal/kg DM", basis: "DM" },
    };
    const asFedBased: FeedAnalysis = {
      feedId: "feed_b",
      cp: { kind: "present", value: 15, unit: "%", basis: "asFed" },
      de: { kind: "present", value: 2.0, unit: "Mcal/kg", basis: "asFed" },
    };
    expect(dmBased.cp.basis).toBe("DM");
    expect(asFedBased.cp.basis).toBe("asFed");
    expect(dmBased.cp.basis).not.toBe(asFedBased.cp.basis);
  });
});

// -----------------------------------------------------------------------------
// Reordered feed list.
// -----------------------------------------------------------------------------

describe("Feed selection — reordered feed list", () => {
  it("preserves feed identity under reordering", () => {
    const original = [alfalfa, barley];
    const reordered = [barley, alfalfa];
    expect(reordered.map((f) => f.feedId)).toEqual([
      "barley_grain",
      "alfalfa_hay_early_bloom",
    ]);
    expect(reordered[0].feedId).toBe(barley.feedId);
    expect(reordered[1].feedId).toBe(alfalfa.feedId);
  });
});

// -----------------------------------------------------------------------------
// Missing optional display metadata.
// -----------------------------------------------------------------------------

describe("Feed selection — missing optional display metadata", () => {
  it("represents a feed without displayName", () => {
    const feed: FeedReference = {
      feedId: "no_display_feed",
      speciesScope: "horse",
      classification: "roughage",
    };
    expect(feed.displayName).toBeUndefined();
    expect(feed.feedId).toBe("no_display_feed");
  });

  it("represents a feed without sourceRef", () => {
    const feed: FeedReference = {
      feedId: "no_source_feed",
      speciesScope: "horse",
      classification: "energy",
    };
    expect(feed.sourceRef).toBeUndefined();
  });
});
