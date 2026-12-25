//==========================================================================================//
//  Formulation Domain — Feed Classification Integration Tests (Phase 02)                   //
//  Real-data integration against @vetwo/feed-data-horse feeds export.                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import {
  classifyFeedCatalog,
  classifyFeedRecord,
  getFeedById,
  loadFeeds,
} from "../../../calc/formulation/classification";

// -----------------------------------------------------------------------------
// Real-data integration against @vetwo/feed-data-horse.
// -----------------------------------------------------------------------------

describe("integration — @vetwo/feed-data-horse feeds", () => {
  const feeds = loadFeeds();

  it("loads all 41 horse feed records", () => {
    expect(feeds).toHaveLength(41);
  });

  it("every feed record has a feedId", () => {
    for (const f of feeds) {
      expect(typeof f.feedId).toBe("string");
      expect(f.feedId.length).toBeGreaterThan(0);
    }
  });

  it("every feed record has a displayName", () => {
    for (const f of feeds) {
      expect(typeof f.displayName).toBe("string");
      expect(f.displayName.length).toBeGreaterThan(0);
    }
  });

  it("every feed record has cp, de, dm as numbers", () => {
    for (const f of feeds) {
      expect(typeof f.cp).toBe("number");
      expect(typeof f.de).toBe("number");
      expect(typeof f.dm).toBe("number");
      expect(Number.isFinite(f.cp)).toBe(true);
      expect(Number.isFinite(f.de)).toBe(true);
      expect(Number.isFinite(f.dm)).toBe(true);
    }
  });

  it("every feed record has a type field", () => {
    for (const f of feeds) {
      expect(f.type).toBeDefined();
    }
  });

  it("classifies every feed record without throwing", () => {
    const result = classifyFeedCatalog(feeds);
    expect(result.inputCount).toBe(41);
    expect(result.classifiedCount).toBe(41);
    expect(result.classified).toHaveLength(41);
  });

  it("every classified record preserves identity", () => {
    const result = classifyFeedCatalog(feeds);
    const classifiedById = new Map(
      result.classified.map((r) => [r.identity.feedId, r]),
    );
    for (const f of feeds) {
      expect(classifiedById.has(f.feedId)).toBe(true);
      const classified = classifiedById.get(f.feedId)!;
      expect(classified.identity.feedId).toBe(f.feedId);
      expect(classified.identity.displayName).toBe(f.displayName);
    }
  });

  it("every classified record has inputUnmutated true", () => {
    const result = classifyFeedCatalog(feeds);
    for (const r of result.classified) {
      expect(r.inputUnmutated).toBe(true);
    }
  });

  it("every classified record has all three nutrient descriptors", () => {
    const result = classifyFeedCatalog(feeds);
    for (const r of result.classified) {
      expect(r.cp).toBeDefined();
      expect(r.de).toBeDefined();
      expect(r.dryMatter).toBeDefined();
    }
  });

  it("classification statuses are one of known/unknown/missing/conflicting", () => {
    const result = classifyFeedCatalog(feeds);
    for (const r of result.classified) {
      expect(["known", "unknown", "missing", "conflicting"]).toContain(
        r.classification.status,
      );
    }
  });

  it("dicalcium_phosphate is classified as conflicting", () => {
    const result = classifyFeedCatalog(feeds);
    const dcp = result.classified.find(
      (r) => r.identity.feedId === "dicalcium_phosphate",
    );
    expect(dcp).toBeDefined();
    expect(dcp!.classification.status).toBe("conflicting");
    expect(dcp!.classification.conflictingValues).toEqual([
      "mineral_phosphorus",
      "mineral_calcium",
    ]);
  });

  it("known classifications have a classification value", () => {
    const result = classifyFeedCatalog(feeds);
    for (const r of result.classified) {
      if (r.classification.status === "known") {
        expect(r.classification.classification).toBeDefined();
        expect(r.classification.conflictingValues).toBeUndefined();
      }
    }
  });
});

// -----------------------------------------------------------------------------
// classifyFeedRecord with real feed record.
// -----------------------------------------------------------------------------

describe("classifyFeedRecord — real feed records", () => {
  it("classifies alfalfa_hay_early_bloom as roughage", () => {
    const feeds = loadFeeds();
    const alfalfa = feeds.find((f) => f.feedId === "alfalfa_hay_early_bloom");
    expect(alfalfa).toBeDefined();
    const result = classifyFeedRecord(alfalfa!);
    expect(result.classification.status).toBe("known");
    expect(result.classification.classification).toBe("roughage");
    expect(result.cp.status).toBe("present");
    expect(result.cp.value).toBe(18);
    expect(result.cp.unit).toBe("%");
    expect(result.cp.basis).toBe("asFed");
    expect(result.de.status).toBe("present");
    expect(result.de.value).toBe(2.24);
    expect(result.de.unit).toBe("Mcal/kg");
    expect(result.de.basis).toBe("asFed");
    expect(result.dryMatter.status).toBe("present");
    expect(result.dryMatter.value).toBe(90.5);
    expect(result.dryMatter.unit).toBe("%");
    expect(result.dryMatter.basis).toBe("asFed");
  });

  it("classifies barley_grain as energy", () => {
    const feeds = loadFeeds();
    const barley = feeds.find((f) => f.feedId === "barley_grain");
    expect(barley).toBeDefined();
    const result = classifyFeedRecord(barley!);
    expect(result.classification.status).toBe("known");
    expect(result.classification.classification).toBe("energy");
  });

  it("classifies limestone as mineral_calcium", () => {
    const feeds = loadFeeds();
    const limestone = feeds.find((f) => f.feedId === "limestone");
    expect(limestone).toBeDefined();
    const result = classifyFeedRecord(limestone!);
    expect(result.classification.status).toBe("known");
    expect(result.classification.classification).toBe("mineral_calcium");
  });
});

// -----------------------------------------------------------------------------
// getFeedById lookup.
// -----------------------------------------------------------------------------

describe("getFeedById", () => {
  it("returns a feed record by feedId", () => {
    const feed = getFeedById("alfalfa_hay_early_bloom");
    expect(feed).toBeDefined();
    expect(feed!.feedId).toBe("alfalfa_hay_early_bloom");
    expect(feed!.displayName).toBe("Alfalfa Hay, Early Bloom");
  });

  it("returns undefined for unknown feedId", () => {
    const feed = getFeedById("nonexistent_feed");
    expect(feed).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// ClassifiedFeedRecord type-level contract.
// -----------------------------------------------------------------------------

describe("ClassifiedFeedRecord type contract", () => {
  it("conforms to expected shape", () => {
    const feeds = loadFeeds();
    const result = classifyFeedRecord(feeds[0]);
    const typed: ClassifiedFeedRecord = result;
    expect(typed.identity.feedId).toBeDefined();
    expect(typed.classification.status).toBeDefined();
    expect(typed.cp.status).toBeDefined();
    expect(typed.de.status).toBeDefined();
    expect(typed.dryMatter.status).toBeDefined();
    expect(typed.inputUnmutated).toBe(true);
  });
});
