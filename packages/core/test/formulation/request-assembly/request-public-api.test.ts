//==========================================================================================//
//  Formulation Domain — Phase 04 Public API and Type-Level Tests                          //
//==========================================================================================//

import { readFileSync } from "node:fs";

import { describe, expect, expectTypeOf, it } from "vitest";

import {
  FORMULATION_REQUEST_SCHEMA_VERSION,
  assembleFormulationRequest,
  getScopedFeedIdentity,
} from "../../../calc/formulation";
import type {
  FormulationRequest,
  FormulationRequestAssemblyResult,
  FormulationRequestCompleteness,
  FormulationSelectedFeed,
  HorseRequirementsAdapterResult,
  FormulationSettings,
  FormulationErrorEntry,
} from "../../../calc/formulation";
import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import {
  realClassifiedFeed,
  realHorseResult,
  requestInput,
  selection,
  syntheticFeed,
} from "./helpers";

const horse = realHorseResult(500);
const alfalfa = realClassifiedFeed("alfalfa_hay_early_bloom");

type AssertNoSolverKeys =
  "solverStatus" | "lpModel" | "objective" extends keyof FormulationRequest
  ? never
  : true;

const assertNoSolverKeys: AssertNoSolverKeys = true;

describe("Phase 04 — public API", () => {
  it("exports the assembler, scoped identity helper, and schema version", () => {
    expect(typeof assembleFormulationRequest).toBe("function");
    expect(typeof getScopedFeedIdentity).toBe("function");
    expect(FORMULATION_REQUEST_SCHEMA_VERSION).toBe("1.0");
  });

  it("assembles and narrows the public result union", () => {
    const result: FormulationRequestAssemblyResult = assembleFormulationRequest(
      requestInput(horse, [selection("item-0", alfalfa)]),
    );

    if (result.ok) {
      expectTypeOf(result.request).toEqualTypeOf<FormulationRequest>();
      expect(result.request.completeness).toBe("complete");
    } else {
      expectTypeOf(result.diagnostics).toEqualTypeOf<
        readonly FormulationErrorEntry[]
      >();
    }
  });

  it("exposes a readonly canonical request with distinct selected-item and source feed identity", () => {
    const result = assembleFormulationRequest(
      requestInput(horse, [selection("item-0", alfalfa)]),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expectTypeOf(result.request.id).toEqualTypeOf<string>();
    expectTypeOf(result.request.schemaVersion).toEqualTypeOf<"1.0">();
    expectTypeOf(result.request.selectedFeeds).toEqualTypeOf<
      readonly FormulationSelectedFeed[]
    >();
    expectTypeOf(
      result.request.completeness,
    ).toEqualTypeOf<FormulationRequestCompleteness>();
    expectTypeOf(result.request.diagnostics).toEqualTypeOf<
      readonly FormulationErrorEntry[]
    >();
    expectTypeOf(result.request.settings).toEqualTypeOf<
      Readonly<FormulationSettings> | undefined
    >();
    expectTypeOf(
      result.request.horse,
    ).toEqualTypeOf<HorseRequirementsAdapterResult>();

    const item: FormulationSelectedFeed = result.request.selectedFeeds[0]!;
    expectTypeOf(item.itemId).toEqualTypeOf<string>();
    expectTypeOf(item.feed).toEqualTypeOf<ClassifiedFeedRecord>();
  });

  it("does not expose solver, LP, or objective keys on the request", () => {
    expect(assertNoSolverKeys).toBe(true);

    const result = assembleFormulationRequest(
      requestInput(horse, [selection("item-0", alfalfa)]),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect("solverStatus" in result.request).toBe(false);
    expect("lpModel" in result.request).toBe(false);
    expect("objective" in result.request).toBe(false);
  });

  it("computes a scoped feed identity from dataset, species scope, and feed id", () => {
    const scoped = getScopedFeedIdentity(alfalfa);
    expect(scoped).toContain("data/horse/feeds.json");
    expect(scoped).toContain("horse");
    expect(scoped).toContain("alfalfa_hay_early_bloom");

    const shared = syntheticFeed();
    expect(getScopedFeedIdentity(shared)).not.toBe(scoped);
  });

  it("does not import legacy formulation, solver, or upstream calculation APIs", () => {
    const source = readFileSync(
      new URL("../../../calc/formulation/requestAssembly.ts", import.meta.url),
      "utf8",
    );

    expect(source).not.toMatch(
      /from\s+["']\.\.?\/(horse|solver|engine|forceDynamic|softDynamic)/,
    );
    expect(source).not.toMatch(
      /\b(resolveAnimalStatus|nutrientRequirement|dailyFeedIntake|classifyFeedRecord|loadFeeds)\s*\(/,
    );
    expect(source).not.toMatch(/from\s+["']@vetwo\/feed-data/);
  });

  it("keeps omitted optional metadata absent and explicit settings intact", () => {
    const withoutSettings = assembleFormulationRequest(
      requestInput(horse, [selection("item-0", alfalfa)]),
    );
    expect(withoutSettings.ok).toBe(true);
    if (!withoutSettings.ok) return;
    expect(withoutSettings.request.settings).toBeUndefined();

    const withSettings = assembleFormulationRequest(
      requestInput(horse, [selection("item-0", alfalfa)], {
        settings: { quantityBasis: "kgAsFedPerDay" },
      }),
    );
    expect(withSettings.ok).toBe(true);
    if (!withSettings.ok) return;
    expect(withSettings.request.settings).toEqual({
      quantityBasis: "kgAsFedPerDay",
    });
  });
});
