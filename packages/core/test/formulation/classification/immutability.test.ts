//==========================================================================================//
//  Formulation Domain — Feed Classification Immutability Tests (Phase 02)                  //
//  Guarantees that classifyFeedRecord and classifyFeedCatalog never mutate input records.  //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type { SourceFeedRecord } from "../../../calc/formulation/classification";
import {
  classifyFeedRecord,
  classifyFeedCatalog,
} from "../../../calc/formulation/classification";

// -----------------------------------------------------------------------------
// Fixtures.
// -----------------------------------------------------------------------------

function record(
  feedId: string,
  overrides?: Partial<SourceFeedRecord>,
): SourceFeedRecord {
  return {
    feedId,
    cp: 18,
    de: 2.24,
    dm: 90.5,
    displayName: "Test Feed",
    type: "roughage",
    ...overrides,
  };
}

const alfalfa: SourceFeedRecord = record("alfalfa_hay_early_bloom", {
  cp: 18,
  de: 2.24,
  dm: 90.5,
  type: "roughage",
});

const dicalciumPhosphate: SourceFeedRecord = record("dicalcium_phosphate", {
  cp: 0,
  de: 0,
  dm: 0,
  type: ["mineral_phosphorus", "mineral_calcium"],
});

// -----------------------------------------------------------------------------
// classifyFeedRecord does not mutate input.
// -----------------------------------------------------------------------------

describe("classifyFeedRecord — input immutability", () => {
  it("does not modify feedId", () => {
    const before = { ...alfalfa };
    classifyFeedRecord(alfalfa);
    expect(alfalfa).toEqual(before);
  });

  it("does not modify cp value", () => {
    const before = { ...alfalfa };
    classifyFeedRecord(alfalfa);
    expect(alfalfa.cp).toBe(before.cp);
  });

  it("does not modify de value", () => {
    const before = { ...alfalfa };
    classifyFeedRecord(alfalfa);
    expect(alfalfa.de).toBe(before.de);
  });

  it("does not modify dm value", () => {
    const before = { ...alfalfa };
    classifyFeedRecord(alfalfa);
    expect(alfalfa.dm).toBe(before.dm);
  });

  it("does not modify type field", () => {
    const before = { ...alfalfa };
    classifyFeedRecord(alfalfa);
    expect(alfalfa.type).toBe(before.type);
  });

  it("does not modify array type field", () => {
    const before = { ...dicalciumPhosphate };
    classifyFeedRecord(dicalciumPhosphate);
    expect(dicalciumPhosphate.type).toEqual(before.type);
    expect(Array.isArray(dicalciumPhosphate.type)).toBe(true);
    expect((dicalciumPhosphate.type as unknown[]).length).toBe(2);
  });

  it("does not modify displayName", () => {
    const before = { ...alfalfa };
    classifyFeedRecord(alfalfa);
    expect(alfalfa.displayName).toBe(before.displayName);
  });

  it("returns a new object, not the input reference", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result).not.toBe(alfalfa);
    expect(result.identity).not.toBe(alfalfa);
    expect(result.cp).not.toBe(alfalfa.cp);
    expect(result.de).not.toBe(alfalfa.de);
    expect(result.dryMatter).not.toBe(alfalfa.dm);
  });
});

// -----------------------------------------------------------------------------
// classifyFeedCatalog does not mutate input array or records.
// -----------------------------------------------------------------------------

describe("classifyFeedCatalog — input immutability", () => {
  it("does not modify input array length", () => {
    const feeds = [alfalfa, dicalciumPhosphate];
    const beforeLength = feeds.length;
    classifyFeedCatalog(feeds);
    expect(feeds.length).toBe(beforeLength);
  });

  it("does not modify input records", () => {
    const feeds = [alfalfa, dicalciumPhosphate];
    const before = feeds.map((f) => ({ ...f }));
    classifyFeedCatalog(feeds);
    expect(feeds).toEqual(before);
  });

  it("returns a new array, not the input reference", () => {
    const feeds = [alfalfa, dicalciumPhosphate];
    const result = classifyFeedCatalog(feeds);
    expect(result.classified).not.toBe(feeds);
    for (const r of result.classified) {
      expect(r.inputUnmutated).toBe(true);
    }
  });

  it("does not mutate records with missing type", () => {
    const { type: _, ...rest } = record("no_type");
    const noType = rest as SourceFeedRecord;
    const before = { ...noType };
    classifyFeedRecord(noType);
    expect(noType).toEqual(before);
    expect(noType.type).toBeUndefined();
  });
});
