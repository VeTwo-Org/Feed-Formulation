//==========================================================================================//
//  Formulation Domain — Nutrient Source Mapping Tests (Phase 02)                           //
//  CP/DE/DM source fields, units, and measurement bases verified against declared schema.  //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type { SourceFeedRecord } from "../../../calc/formulation/classification";
import {
  classifyFeedRecord,
  classifyFeedCatalog,
  FEED_UNITS,
  loadFeedUnits,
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

const limestone: SourceFeedRecord = record("limestone", {
  cp: 0,
  de: 0,
  dm: 0,
  type: "mineral_calcium",
});

// -----------------------------------------------------------------------------
// FEED_UNITS constant.
// -----------------------------------------------------------------------------

describe("FEED_UNITS", () => {
  it("declares CP unit as %", () => {
    expect(FEED_UNITS.cp).toBe("%");
  });

  it("declares DE unit as Mcal/kg", () => {
    expect(FEED_UNITS.de).toBe("Mcal/kg");
  });

  it("declares DM unit as %", () => {
    expect(FEED_UNITS.dm).toBe("%");
  });
});

// -----------------------------------------------------------------------------
// loadFeedUnits.
// -----------------------------------------------------------------------------

describe("loadFeedUnits", () => {
  it("returns CP/DE/DM unit declarations", () => {
    const units = loadFeedUnits();
    expect(units.cp).toBe("%");
    expect(units.de).toBe("Mcal/kg");
    expect(units.dm).toBe("%");
  });
});

// -----------------------------------------------------------------------------
// CP source mapping.
// -----------------------------------------------------------------------------

describe("CP source mapping", () => {
  it("maps cp field to unit % and basis asFed", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.cp.status).toBe("present");
    expect(result.cp.value).toBe(18);
    expect(result.cp.unit).toBe("%");
    expect(result.cp.basis).toBe("asFed");
    expect(result.cp.fieldPath).toBe("cp");
  });

  it("treats cp=0 as present, not missing", () => {
    const result = classifyFeedRecord(limestone);
    expect(result.cp.status).toBe("present");
    expect(result.cp.value).toBe(0);
    expect(result.cp.diagnostic).toBeUndefined();
  });

  it("marks missing cp as missing", () => {
    const { cp: _, ...rest } = record("no_cp");
    const result = classifyFeedRecord(rest as SourceFeedRecord);
    expect(result.cp.status).toBe("missing");
    expect(result.cp.value).toBeUndefined();
    expect(result.cp.diagnostic?.code).toBe("MISSING_NUTRIENT_VALUE");
    expect(result.cp.diagnostic?.severity).toBe("warning");
  });

  it("marks non-numeric cp as invalid", () => {
    const result = classifyFeedRecord(
      record("bad_cp", { cp: "eighteen" as unknown as number }),
    );
    expect(result.cp.status).toBe("invalid");
    expect(result.cp.value).toBeUndefined();
    expect(result.cp.diagnostic?.code).toBe("INVALID_NUTRIENT_VALUE");
    expect(result.cp.diagnostic?.severity).toBe("error");
  });

  it("marks negative cp as invalid", () => {
    const result = classifyFeedRecord(record("neg_cp", { cp: -5 }));
    expect(result.cp.status).toBe("invalid");
    expect(result.cp.diagnostic?.code).toBe("NEGATIVE_NUTRIENT_VALUE");
    expect(result.cp.diagnostic?.severity).toBe("error");
  });
});

// -----------------------------------------------------------------------------
// DE source mapping.
// -----------------------------------------------------------------------------

describe("DE source mapping", () => {
  it("maps de field to unit Mcal/kg and basis asFed", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.de.status).toBe("present");
    expect(result.de.value).toBe(2.24);
    expect(result.de.unit).toBe("Mcal/kg");
    expect(result.de.basis).toBe("asFed");
    expect(result.de.fieldPath).toBe("de");
  });

  it("treats de=0 as present, not missing", () => {
    const result = classifyFeedRecord(limestone);
    expect(result.de.status).toBe("present");
    expect(result.de.value).toBe(0);
    expect(result.de.diagnostic).toBeUndefined();
  });

  it("marks missing de as missing", () => {
    const { de: _, ...rest } = record("no_de");
    const result = classifyFeedRecord(rest as SourceFeedRecord);
    expect(result.de.status).toBe("missing");
    expect(result.de.diagnostic?.code).toBe("MISSING_NUTRIENT_VALUE");
  });
});

// -----------------------------------------------------------------------------
// DM source mapping.
// -----------------------------------------------------------------------------

describe("DM source mapping", () => {
  it("maps dm field to unit % and basis asFed", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.dryMatter.status).toBe("present");
    expect(result.dryMatter.value).toBe(90.5);
    expect(result.dryMatter.unit).toBe("%");
    expect(result.dryMatter.basis).toBe("asFed");
    expect(result.dryMatter.fieldPath).toBe("dm");
  });

  it("treats dm=0 as present, not missing", () => {
    const result = classifyFeedRecord(limestone);
    expect(result.dryMatter.status).toBe("present");
    expect(result.dryMatter.value).toBe(0);
    expect(result.dryMatter.diagnostic).toBeUndefined();
  });

  it("marks missing dm as missing", () => {
    const { dm: _, ...rest } = record("no_dm");
    const result = classifyFeedRecord(rest as SourceFeedRecord);
    expect(result.dryMatter.status).toBe("missing");
    expect(result.dryMatter.diagnostic?.code).toBe("MISSING_NUTRIENT_VALUE");
  });
});

// -----------------------------------------------------------------------------
// Source provenance preserved on descriptors.
// -----------------------------------------------------------------------------

describe("source provenance", () => {
  it("attaches source dataset to all descriptors", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.cp.source).toBe("data/horse/feeds.json");
    expect(result.de.source).toBe("data/horse/feeds.json");
    expect(result.dryMatter.source).toBe("data/horse/feeds.json");
  });

  it("attaches correct field paths", () => {
    const result = classifyFeedRecord(alfalfa);
    expect(result.cp.fieldPath).toBe("cp");
    expect(result.de.fieldPath).toBe("de");
    expect(result.dryMatter.fieldPath).toBe("dm");
  });
});

// -----------------------------------------------------------------------------
// Catalog-level nutrient mapping — every feed accounted for.
// -----------------------------------------------------------------------------

describe("catalog-level nutrient mapping", () => {
  it("maps every feed record in catalog", () => {
    const feeds = [alfalfa, limestone];
    const result = classifyFeedCatalog(feeds);
    expect(result.classified).toHaveLength(2);
    expect(result.inputCount).toBe(2);
    expect(result.classifiedCount).toBe(2);
  });

  it("preserves source dataset across catalog", () => {
    const result = classifyFeedCatalog([alfalfa, limestone]);
    for (const r of result.classified) {
      expect(r.identity.sourceDataset).toBe("data/horse/feeds.json");
    }
  });
});
