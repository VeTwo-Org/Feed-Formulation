//==========================================================================================//
//  Formulation Domain — Phase 04 Request Assembly Tests (basic behavior)                 //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import type { HorseRequirementsAdapterResult } from "../../../calc/formulation/types";
import {
  realClassifiedFeed,
  realHorseResult,
  realHorseResultFailed,
  realHorseResultMissingCp,
  requestInput,
  selection,
  syntheticFeed,
} from "./helpers";

function assemble(
  horse: HorseRequirementsAdapterResult,
  feeds: ReadonlyArray<{
    itemId: string;
    feed: ReturnType<typeof realClassifiedFeed>;
  }>,
) {
  return assembleFormulationRequest(requestInput(horse, feeds));
}

describe("Phase 04 — basic request assembly", () => {
  const horse = realHorseResult(500);
  const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");
  const oat = realClassifiedFeed("oats_grain");

  it("assembles a complete request with one real feed and preserves the canonical horse snapshot", () => {
    const result = assemble(horse, [selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.request.id).toBe("req-test-001");
    expect(result.request.schemaVersion).toBe("1.0");
    expect(result.request.correlationId).toBeUndefined();
    expect(result.request.completeness).toBe("complete");
    expect(result.request.diagnostics).toEqual([]);
    expect(result.request.horse.state).toBe("complete");
    expect(result.request.horse.snapshot.cp).toMatchObject({
      semantics: "minimum",
      value: 630,
      unit: "g/day",
    });
    expect(result.request.horse.snapshot.de).toMatchObject({
      semantics: "minimum",
      value: 16.7,
      unit: "Mcal/day",
    });
    expect(result.request.horse.snapshot.dfiLower).toMatchObject({
      semantics: "minimum",
      value: 7.5,
      unit: "kg/day",
    });
    expect(result.request.horse.snapshot.dfiUpper).toMatchObject({
      semantics: "maximum",
      value: 10,
      unit: "kg/day",
    });
    expect(result.request.selectedFeeds).toHaveLength(1);
    expect(result.request.selectedFeeds[0]).toMatchObject({
      itemId: "item-0",
      feed: expect.objectContaining({
        identity: expect.objectContaining({
          feedId: "alfalfa_hay_early_bloom",
        }),
      }),
    });
    expect(result.request.settings).toBeUndefined();
  });

  it("preserves selected-feed order and distinct selected-item ids", () => {
    const result = assemble(horse, [
      selection("first", alfalfa),
      selection("second", oat),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.selectedFeeds.map((entry) => entry.itemId)).toEqual([
      "first",
      "second",
    ]);
    expect(
      result.request.selectedFeeds.map((entry) => entry.feed.identity.feedId),
    ).toEqual(["alfalfa_hay_early_bloom", "oats_grain"]);
  });

  it("returns a structured failure for an empty feed collection", () => {
    const result = assemble(horse, []);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0]).toMatchObject({
      code: "EMPTY_FEED_LIST",
      severity: "fatal",
      fieldPath: "selectedFeeds",
      blocksProgression: true,
    });
  });

  it("returns a structured failure when the horse snapshot is missing", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      horse: undefined as unknown as HorseRequirementsAdapterResult,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "MISSING_HORSE_SNAPSHOT",
      fieldPath: "horse",
    });
  });

  it("returns a structured failure when the Phase 03 result failed without a snapshot", () => {
    const failed = realHorseResultFailed();
    expect(failed.state).toBe("failed");
    expect(failed.snapshot).toBeUndefined();

    const result = assemble(failed, [selection("item-0", alfalfa)]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "MISSING_HORSE_SNAPSHOT",
      fieldPath: "horse.snapshot",
    });
  });

  it("assembles a partial request without discarding upstream diagnostics or zero-filling", () => {
    const partial = realHorseResultMissingCp(500);
    expect(partial.state).toBe("partial");

    const result = assemble(partial, [selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("partial");
    expect(result.request.horse.state).toBe("partial");
    expect(result.request.horse.snapshot.cp).toEqual({ kind: "missing" });
    expect(result.request.horse.snapshot.de).toMatchObject({ value: 16.7 });
    expect(result.request.horse.snapshot.dfiLower).toMatchObject({
      value: 7.5,
    });

    const codes = result.request.diagnostics.map(
      (diagnostic) => diagnostic.code,
    );
    expect(codes).toContain("INCOMPLETE_HORSE_SNAPSHOT");
    expect(codes).toContain("UNRESOLVED_CP_REQUIREMENT");
    expect(
      result.request.diagnostics.every(
        (diagnostic) => !diagnostic.blocksProgression,
      ),
    ).toBe(true);
  });

  it("preserves omitted settings and never invents defaults", () => {
    const result = assemble(horse, [selection("item-0", alfalfa)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.settings).toBeUndefined();
  });

  it("preserves explicit settings exactly, including objective metadata without interpreting it", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      settings: {
        quantityBasis: "kgAsFedPerDay",
        objectivePolicy: "feasibility",
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.settings).toEqual({
      quantityBasis: "kgAsFedPerDay",
      objectivePolicy: "feasibility",
    });
    expect(Object.isFrozen(result.request.settings)).toBe(true);
  });

  it("leaves an omitted objectivePolicy absent when quantityBasis is supplied", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      settings: { quantityBasis: "kgDMPerDay" },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.settings).toEqual({ quantityBasis: "kgDMPerDay" });
    expect("objectivePolicy" in (result.request.settings as object)).toBe(
      false,
    );
  });

  it("is deterministic and does not generate a request id", () => {
    const input = requestInput(horse, [
      selection("item-0", alfalfa),
      selection("item-1", oat),
    ]);
    const first = assembleFormulationRequest(input);
    const second = assembleFormulationRequest(input);

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(first.request.id).toBe("req-test-001");
    expect(second.request.id).toBe("req-test-001");
    expect(first.request).toEqual(second.request);
  });

  it("rejects an unsupported request schema version", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      identity: { id: "req-001", schemaVersion: "2.0" },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
      fieldPath: "identity.schemaVersion",
    });
  });

  it("rejects a missing request id", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      identity: { id: undefined as unknown as string, schemaVersion: "1.0" },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "MISSING_REQUEST_ID",
      fieldPath: "identity.id",
    });
  });

  it("rejects a blank or control-character request id", () => {
    for (const id of ["   ", "bad\u0000id"]) {
      const result = assembleFormulationRequest({
        ...requestInput(horse, [selection("item-0", alfalfa)]),
        identity: { id, schemaVersion: "1.0" },
      });
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.diagnostics[0]).toMatchObject({
        code: "INVALID_REQUEST_ID",
        fieldPath: "identity.id",
      });
    }
  });

  it("rejects an unsupported formulation setting value", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      settings: { quantityBasis: "kgDM" } as never,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics[0]).toMatchObject({
      code: "UNSUPPORTED_FORMULATION_SETTING",
      fieldPath: "settings.quantityBasis",
    });
  });

  it("drops unsupported extra settings keys instead of copying them into the request", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      settings: { quantityBasis: "kgDMPerDay", unknownSetting: "x" } as never,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.settings).toEqual({ quantityBasis: "kgDMPerDay" });
    expect("unknownSetting" in (result.request.settings as object)).toBe(false);
  });

  it("preserves a caller-supplied correlation id and omits it when not supplied", () => {
    const withCorrelation = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      identity: {
        id: "req-001",
        schemaVersion: "1.0",
        correlationId: "trace-abc",
      },
    });
    expect(withCorrelation.ok).toBe(true);
    if (!withCorrelation.ok) return;
    expect(withCorrelation.request.correlationId).toBe("trace-abc");

    const withoutCorrelation = assemble(horse, [selection("item-0", alfalfa)]);
    expect(withoutCorrelation.ok).toBe(true);
    if (!withoutCorrelation.ok) return;
    expect(withoutCorrelation.request.correlationId).toBeUndefined();
  });

  it("does not let settings alter scientific inputs or completeness", () => {
    const result = assembleFormulationRequest({
      ...requestInput(horse, [selection("item-0", alfalfa)]),
      settings: {
        quantityBasis: "kgAsFedPerDay",
        objectivePolicy: "feasibility",
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.completeness).toBe("complete");
    expect(result.request.horse.snapshot.cp).toMatchObject({
      value: 630,
      unit: "g/day",
    });
    expect(result.request.horse.snapshot.dfiLower).toMatchObject({
      value: 7.5,
      unit: "kg/day",
    });
    expect(result.request.selectedFeeds[0]?.feed.cp.value).toBe(18);
    expect(result.request.selectedFeeds[0]?.feed.de.value).toBe(2.24);
  });

  it("keeps synthetic feed fixtures explicit and does not classify them", () => {
    const feed = syntheticFeed();
    const result = assemble(horse, [selection("item-0", feed)]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.selectedFeeds[0]?.feed.identity.feedId).toBe(
      "synthetic_feed",
    );
    expect(result.request.selectedFeeds[0]?.feed.classification.status).toBe(
      "known",
    );
  });
});
