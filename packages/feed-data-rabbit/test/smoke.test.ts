import { describe, expect, it } from "vitest";
import * as pkg from "../src/index.js";
import requirementsJson from "../requirements.json";
import displayNamesJson from "../displayNames.json";
import feedConstraintsJson from "../feedConstraints.json";
import unitsJson from "../units.json";
import feedsJson from "../feeds.json";
import feedUnitsJson from "../feedUnits.json";
import feedCatalogJson from "../feedCatalog.json";


describe("@vetwo/feed-data-rabbit", () => {
  it("exposes species identity", () => {
    expect((pkg as Record<string, unknown>)["species"]).toBe("rabbit");
  });

  it("exposes manifest matching package identity", () => {
    const manifest = (pkg as Record<string, unknown>)["manifest"] as {
      packageName: string;
      speciesId: string;
    };
    expect(manifest.packageName).toBe("@vetwo/feed-data-rabbit");
    expect(manifest.speciesId).toBe("rabbit");
  });

  it("exposes every declared dataset", () => {
  expect((pkg as Record<string, unknown>)["requirements"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["displayNames"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["feedConstraints"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["units"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["feeds"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["feedUnits"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["feedCatalog"]).toBeDefined();
  });

  it("publishes raw JSON twins identical to the TS exports", () => {
  expect(requirementsJson).toEqual((pkg as Record<string, unknown>)["requirements"]);
  expect(displayNamesJson).toEqual((pkg as Record<string, unknown>)["displayNames"]);
  expect(feedConstraintsJson).toEqual((pkg as Record<string, unknown>)["feedConstraints"]);
  expect(unitsJson).toEqual((pkg as Record<string, unknown>)["units"]);
  expect(feedsJson).toEqual((pkg as Record<string, unknown>)["feeds"]);
  expect(feedUnitsJson).toEqual((pkg as Record<string, unknown>)["feedUnits"]);
  expect(feedCatalogJson).toEqual((pkg as Record<string, unknown>)["feedCatalog"]);
  });

  it("omits absent domains instead of fabricating them", () => {
  expect("mineralRequirements" in pkg).toBe(false);
  expect("mineralsLimits" in pkg).toBe(false);
  expect("consumption" in pkg).toBe(false);
  expect("dryMatterBasis" in pkg).toBe(false);
  expect("milkProduction" in pkg).toBe(false);
  expect("lactation" in pkg).toBe(false);
  expect("dryMatterIntake" in pkg).toBe(false);
  });

});
