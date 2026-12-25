import { describe, expect, it } from "vitest";
import * as pkg from "../src/index.js";
import feedsJson from "../feeds.json";
import feedConstraintsJson from "../feedConstraints.json";
import requirementsJson from "../requirements.json";
import displayNamesJson from "../displayNames.json";
import mineralRequirementsJson from "../mineralRequirements.json";
import mineralsLimitsJson from "../mineralsLimits.json";
import unitsJson from "../units.json";
import consumptionJson from "../consumption.json";
import dryMatterBasisJson from "../dryMatterBasis.json";
import dietProportionJson from "../dietProportion.json";
import feedUnitsJson from "../feedUnits.json";
import feedCatalogJson from "../feedCatalog.json";
import mineralsJson from "../minerals.json";


describe("@vetwo/feed-data-horse", () => {
  it("exposes species identity", () => {
    expect((pkg as Record<string, unknown>)["species"]).toBe("horse");
  });

  it("exposes manifest matching package identity", () => {
    const manifest = (pkg as Record<string, unknown>)["manifest"] as {
      packageName: string;
      speciesId: string;
    };
    expect(manifest.packageName).toBe("@vetwo/feed-data-horse");
    expect(manifest.speciesId).toBe("horse");
  });

  it("exposes every declared dataset", () => {
  expect((pkg as Record<string, unknown>)["feeds"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["feedConstraints"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["requirements"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["displayNames"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["mineralRequirements"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["mineralsLimits"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["units"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["consumption"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["dryMatterBasis"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["dietProportion"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["feedUnits"]).toBeDefined();
  expect((pkg as Record<string, unknown>)["feedCatalog"]).toBeDefined();
  });

  it("publishes raw JSON twins identical to the TS exports", () => {
  expect(feedsJson).toEqual((pkg as Record<string, unknown>)["feeds"]);
  expect(feedConstraintsJson).toEqual((pkg as Record<string, unknown>)["feedConstraints"]);
  expect(requirementsJson).toEqual((pkg as Record<string, unknown>)["requirements"]);
  expect(displayNamesJson).toEqual((pkg as Record<string, unknown>)["displayNames"]);
  expect(mineralRequirementsJson).toEqual((pkg as Record<string, unknown>)["mineralRequirements"]);
  expect(mineralsLimitsJson).toEqual((pkg as Record<string, unknown>)["mineralsLimits"]);
  expect(unitsJson).toEqual((pkg as Record<string, unknown>)["units"]);
  expect(consumptionJson).toEqual((pkg as Record<string, unknown>)["consumption"]);
  expect(dryMatterBasisJson).toEqual((pkg as Record<string, unknown>)["dryMatterBasis"]);
  expect(dietProportionJson).toEqual((pkg as Record<string, unknown>)["dietProportion"]);
  expect(feedUnitsJson).toEqual((pkg as Record<string, unknown>)["feedUnits"]);
  expect(feedCatalogJson).toEqual((pkg as Record<string, unknown>)["feedCatalog"]);
  expect(mineralsJson).toEqual((pkg as Record<string, unknown>)["mineralsLimits"]);
  });

  it("omits absent domains instead of fabricating them", () => {
  expect("milkProduction" in pkg).toBe(false);
  expect("lactation" in pkg).toBe(false);
  expect("dryMatterIntake" in pkg).toBe(false);
  });

});
