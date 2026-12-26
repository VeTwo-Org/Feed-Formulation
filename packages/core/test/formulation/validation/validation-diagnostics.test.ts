//==========================================================================================//
//  Formulation Domain — Phase 05 Diagnostics Merge/Dedupe/Order Tests                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type { FormulationErrorEntry } from "../../../calc/formulation/errors";
import {
  BLOCKING_CODES,
  collectDiagnostics,
  entryKey,
  mergeDiagnostic,
} from "../../../calc/formulation/validation";

const entry = (
  code: string,
  severity: "fatal" | "error" | "warning",
): FormulationErrorEntry => ({
  code: code as never,
  severity,
  feedId: "f1",
  animalId: "a1",
  fieldPath: "p1",
  message: `message for ${code}`,
  blocksProgression: severity !== "warning",
});

describe("Phase 05 — diagnostics dedupe and escalation", () => {
  it("dedupes entries with the same code/feed/animal/field", () => {
    const entries: FormulationErrorEntry[] = [];
    mergeDiagnostic(entries, entry("MISSING_FEED_CP_ANALYSIS", "warning"));
    mergeDiagnostic(entries, entry("MISSING_FEED_CP_ANALYSIS", "error"));
    expect(entries).toHaveLength(1);
    expect(entries[0]!.severity).toBe("error");
    expect(entries[0]!.blocksProgression).toBe(true);
  });

  it("keeps the highest severity when deduping", () => {
    const entries: FormulationErrorEntry[] = [];
    mergeDiagnostic(entries, entry("INCONSISTENT_HORSE_REFERENCE", "error"));
    mergeDiagnostic(entries, entry("INCONSISTENT_HORSE_REFERENCE", "fatal"));
    expect(entries).toHaveLength(1);
    expect(entries[0]!.severity).toBe("fatal");
  });

  it("treats entries with different fields as distinct", () => {
    const entries: FormulationErrorEntry[] = [];
    mergeDiagnostic(entries, entry("MISSING_FEED_CP_ANALYSIS", "error"));
    mergeDiagnostic(entries, {
      ...entry("MISSING_FEED_CP_ANALYSIS", "error"),
      fieldPath: "p2",
    });
    expect(entries).toHaveLength(2);
  });

  it("entryKey is stable", () => {
    const a = entry("X", "error");
    const b = entry("X", "error");
    expect(entryKey(a)).toBe(entryKey(b));
  });
});

describe("Phase 05 — collectDiagnostics ordering", () => {
  it("sorts by severity, then code, then identifiers", () => {
    const entries = collectDiagnostics([
      entry("ZULU", "warning"),
      entry("BETA", "fatal"),
      entry("ALPHA", "error"),
      entry("GAMMA", "warning"),
    ]);
    expect(entries.map((e) => `${e.severity}:${e.code}`)).toEqual([
      "fatal:BETA",
      "error:ALPHA",
      "warning:GAMMA",
      "warning:ZULU",
    ]);
  });

  it("classifies blocking codes correctly", () => {
    // Missing DM is warning-only for the as-fed basis; a DM-basis request is
    // partial/blocking through completeness and the fatal descriptor check.
    expect(BLOCKING_CODES.has("MISSING_FEED_DM_ANALYSIS")).toBe(false);
    expect(BLOCKING_CODES.has("INVALID_FEED_DM_VALUE")).toBe(true);
    expect(BLOCKING_CODES.has("DUPLICATE_SOURCE_FEED_IDENTITY")).toBe(false);
    expect(BLOCKING_CODES.has("FEED_INPUT_MUTATED")).toBe(true);
    expect(BLOCKING_CODES.has("MISSING_REQUIREMENT_OBSERVATIONS")).toBe(false);
  });
});
