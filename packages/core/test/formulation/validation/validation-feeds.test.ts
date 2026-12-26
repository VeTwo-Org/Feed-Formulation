//==========================================================================================//
//  Formulation Domain — Phase 05 Feed Selection & Analysis Tests                           //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import type { FormulationRequest, FormulationSettings } from "../../../calc/formulation/types";
import { validateFormulationRequest } from "../../../calc/formulation/validation";
import {
  realHorseResult,
  syntheticFeed,
} from "../request-assembly/helpers";
import { assembleValidRequest } from "./helpers";

function assembleSyntheticRequest(
  feed: ClassifiedFeedRecord,
  settings?: FormulationSettings,
): FormulationRequest {
  const result = assembleFormulationRequest({
    identity: { id: "req-test-dm", schemaVersion: "1.0" },
    horse: realHorseResult(500),
    selectedFeeds: [{ itemId: "item-0", feed }],
    settings,
  });
  if (!result.ok) {
    throw new Error(
      `failed to assemble synthetic request: ${result.diagnostics.map((d) => d.code).join(",")}`,
    );
  }
  return result.request;
}

function missingDmFeed(): ClassifiedFeedRecord {
  return syntheticFeed({
    dryMatter: {
      status: "missing",
      fieldPath: "dm",
      unit: "%",
      basis: "asFed",
      source: "data/horse/feeds.json",
    },
  });
}

function invalidDmFeed(value: number): ClassifiedFeedRecord {
  return syntheticFeed({
    dryMatter: {
      status: "present",
      value,
      unit: "%",
      basis: "asFed",
      fieldPath: "dm",
      source: "data/horse/feeds.json",
    },
  });
}

function feedRequest(overrides: Record<string, unknown>): unknown {
  const { request } = assembleValidRequest();
  return { ...request, ...overrides };
}

describe("Phase 05 — feed selection and analysis", () => {
  it("rejects an empty feed list", () => {
    const { request } = assembleValidRequest();
    const empty = { ...request, selectedFeeds: [] } as unknown;
    const result = validateFormulationRequest(empty);
    expect(result.ok).toBe(false);
    expect(result.blocking.some((d) => d.code === "EMPTY_FEED_LIST")).toBe(
      true,
    );
  });

  it("rejects duplicate item ids", () => {
    const { request } = assembleValidRequest();
    const dupe = {
      ...request,
      selectedFeeds: [
        ...request.selectedFeeds,
        {
          ...request.selectedFeeds[0]!,
          itemId: request.selectedFeeds[0]!.itemId,
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(dupe);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "DUPLICATE_SELECTED_ITEM_ID"),
    ).toBe(true);
  });

  it("rejects a missing source feed identity", () => {
    const { request } = assembleValidRequest();
    const bad = {
      ...request,
      selectedFeeds: [
        {
          ...request.selectedFeeds[0]!,
          feed: { ...request.selectedFeeds[0]!.feed, identity: undefined },
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(bad);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "INVALID_SOURCE_FEED_IDENTITY"),
    ).toBe(true);
  });

  it("rejects a missing source reference", () => {
    const { request } = assembleValidRequest();
    const bad = {
      ...request,
      selectedFeeds: [
        {
          ...request.selectedFeeds[0]!,
          feed: {
            ...request.selectedFeeds[0]!.feed,
            identity: {
              ...request.selectedFeeds[0]!.feed.identity,
              sourceRef: "",
            },
          },
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(bad);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "MISSING_FEED_SOURCE_REFERENCE"),
    ).toBe(true);
  });

  it("rejects a feed marked as mutated during classification", () => {
    const { request } = assembleValidRequest();
    const mutated = {
      ...request,
      selectedFeeds: [
        {
          ...request.selectedFeeds[0]!,
          feed: { ...request.selectedFeeds[0]!.feed, inputUnmutated: false },
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(mutated);
    expect(result.ok).toBe(false);
    expect(result.blocking.some((d) => d.code === "FEED_INPUT_MUTATED")).toBe(
      true,
    );
  });

  it("rejects an unresolved feed classification", () => {
    const { request } = assembleValidRequest();
    const unresolved = {
      ...request,
      selectedFeeds: [
        {
          ...request.selectedFeeds[0]!,
          feed: {
            ...request.selectedFeeds[0]!.feed,
            classification: {
              ...request.selectedFeeds[0]!.feed.classification,
              status: "unknown",
            },
          },
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(unresolved);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "UNRESOLVED_FEED_CLASSIFICATION"),
    ).toBe(true);
  });

  it("rejects a missing CP feed analysis", () => {
    const { request } = assembleValidRequest();
    const bad = {
      ...request,
      selectedFeeds: [
        {
          ...request.selectedFeeds[0]!,
          feed: {
            ...request.selectedFeeds[0]!.feed,
            cp: { status: "missing" },
          },
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(bad);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "MISSING_FEED_CP_ANALYSIS"),
    ).toBe(true);
  });

  it("allows a missing DM feed analysis for the as-fed basis", () => {
    const request = assembleSyntheticRequest(missingDmFeed());
    const result = validateFormulationRequest(request);
    expect(result.ok).toBe(true);
    expect(
      result.warnings.some((d) => d.code === "MISSING_FEED_DM_ANALYSIS"),
    ).toBe(true);
    expect(
      result.blocking.some((d) => d.code === "MISSING_FEED_DM_ANALYSIS"),
    ).toBe(false);
  });

  it("rejects a missing DM feed analysis for the DM basis", () => {
    const request = assembleSyntheticRequest(missingDmFeed(), {
      quantityBasis: "kgDMPerDay",
    });
    const result = validateFormulationRequest(request);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "MISSING_FEED_DM_ANALYSIS"),
    ).toBe(true);
  });

  it("rejects a DM value outside 0..100 for the DM basis", () => {
    const request = assembleSyntheticRequest(invalidDmFeed(110), {
      quantityBasis: "kgDMPerDay",
    });
    const result = validateFormulationRequest(request);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "INVALID_FEED_DM_VALUE"),
    ).toBe(true);
  });

  it("does not validate DM values for the as-fed basis", () => {
    const request = assembleSyntheticRequest(invalidDmFeed(110));
    const result = validateFormulationRequest(request);
    expect(result.ok).toBe(true);
  });

  it("allows a zero DM value", () => {
    const { request } = assembleValidRequest();
    const zeroDm = {
      ...request,
      selectedFeeds: [
        {
          ...request.selectedFeeds[0]!,
          feed: {
            ...request.selectedFeeds[0]!.feed,
            dryMatter: {
              ...request.selectedFeeds[0]!.feed.dryMatter,
              value: 0,
            },
          },
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(zeroDm);
    expect(result.ok).toBe(true);
  });

  it("rejects an incompatible feed unit for CP", () => {
    const { request } = assembleValidRequest();
    const bad = {
      ...request,
      selectedFeeds: [
        {
          ...request.selectedFeeds[0]!,
          feed: {
            ...request.selectedFeeds[0]!.feed,
            cp: { ...request.selectedFeeds[0]!.feed.cp, unit: "Mcal" },
          },
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(bad);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) =>
        ["UNKNOWN_FEED_NUTRIENT_UNIT", "INCOMPATIBLE_UNIT_CONVERSION"].includes(
          d.code,
        ),
      ),
    ).toBe(true);
  });

  it("rejects an unsupported measurement basis", () => {
    const { request } = assembleValidRequest();
    const bad = {
      ...request,
      selectedFeeds: [
        {
          ...request.selectedFeeds[0]!,
          feed: {
            ...request.selectedFeeds[0]!.feed,
            cp: { ...request.selectedFeeds[0]!.feed.cp, basis: "foo" },
          },
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(bad);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some(
        (d) => d.code === "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
      ),
    ).toBe(true);
  });

  it("accepts duplicate source selection with distinct item ids as a warning only", () => {
    const { request } = assembleValidRequest();
    const dupSource = {
      ...request,
      selectedFeeds: [
        ...request.selectedFeeds,
        {
          itemId: "item-dup",
          feed: request.selectedFeeds[0]!.feed,
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(dupSource);
    expect(result.ok).toBe(true);
    expect(
      result.warnings.some((d) => d.code === "DUPLICATE_SOURCE_FEED_IDENTITY"),
    ).toBe(true);
  });
});
