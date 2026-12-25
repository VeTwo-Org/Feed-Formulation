import type { SpeciesDataDefinition } from "./types.js";

function def(
  id: string,
  displayName: string,
  packageName: string,
  datasets: SpeciesDataDefinition["datasets"],
): SpeciesDataDefinition {
  return {
    id,
    displayName,
    sourceDirectory: id,
    packageName,
    packageDir: packageName.replace(/^@vetwo\//, ""),
    datasets,
  };
}

const req = (exportName: string, file: string) => ({
  exportName,
  file,
  required: true,
});
const opt = (exportName: string, file: string) => ({
  exportName,
  file,
  required: false,
});

/** Horse: the only species with feeds, mineral requirements and limits. */
export const horse: SpeciesDataDefinition = {
  ...def("horse", "Horse", "@vetwo/feed-data-horse", [
    req("feeds", "feeds.json"),
    req("feedConstraints", "feed-constraints.json"),
    req("requirements", "requirements.json"),
    req("displayNames", "display-names.json"),
    req("mineralRequirements", "mineral-requirements.json"),
    req("mineralsLimits", "minerals-limits.json"),
    req("units", "horse-unit.json"),
    req("consumption", "consumption.json"),
    req("dryMatterBasis", "dry-matter-basis.json"),
    req("dietProportion", "diet-proportion.json"),
    // Derived static export (no source file): the species feed catalog is
    // built at merge time from effective feeds. Always skipped at load,
    // never fabricated.
    opt("feedCatalog", "derived:feeds"),
  ]),
  // Legacy alias consumed by @vetwo/feed-core (`minerals.json`).
  jsonAliases: [{ exportName: "mineralsLimits", alias: "minerals" }],
};

/** Dairy: requirements family plus constraints and units. No feeds table. */
export const dairy: SpeciesDataDefinition = def(
  "dairy",
  "Dairy",
  "@vetwo/feed-data-dairy",
  [
    req("requirements", "requirements.json"),
    req("displayNames", "display-names.json"),
    req("milkProduction", "milk-production.json"),
    req("lactation", "lactation.json"),
    req("dryMatterIntake", "dry-matter-intake.json"),
    req("feedConstraints", "feed-constraints.json"),
    req("units", "dairy-unit.json"),
    opt("feedCatalog", "derived:feeds"),
  ],
);

/** Beef: heifer/steer stay nested inside requirements — never flattened. */
export const beef: SpeciesDataDefinition = def(
  "beef",
  "Beef",
  "@vetwo/feed-data-beef",
  [
    req("requirements", "requirements.json"),
    req("displayNames", "display-names.json"),
    req("feedConstraints", "feed-constraints.json"),
    req("units", "beef-unit.json"),
    opt("feedCatalog", "derived:feeds"),
  ],
);

export const goat: SpeciesDataDefinition = def(
  "goat",
  "Goat",
  "@vetwo/feed-data-goat",
  [
    req("requirements", "requirements.json"),
    req("displayNames", "display-names.json"),
    req("feedConstraints", "feed-constraints.json"),
    req("units", "goat-unit.json"),
    opt("feedCatalog", "derived:feeds"),
  ],
);

export const sheep: SpeciesDataDefinition = def(
  "sheep",
  "Sheep",
  "@vetwo/feed-data-sheep",
  [
    req("requirements", "requirements.json"),
    req("displayNames", "display-names.json"),
    req("feedConstraints", "feed-constraints.json"),
    req("units", "sheep-unit.json"),
    opt("feedCatalog", "derived:feeds"),
  ],
);

export const rabbit: SpeciesDataDefinition = def(
  "rabbit",
  "Rabbit",
  "@vetwo/feed-data-rabbit",
  [
    req("requirements", "requirements.json"),
    req("displayNames", "display-names.json"),
    req("feedConstraints", "feed-constraints.json"),
    req("units", "rabbit-unit.json"),
    opt("feedCatalog", "derived:feeds"),
  ],
);

/**
 * Poultry: requirements.json exists but is explicitly `{}` — preserved as a
 * present-but-empty export (fact, not fabrication). No other species'
 * data is ever substituted.
 */
export const poultry: SpeciesDataDefinition = def(
  "poultry",
  "Poultry",
  "@vetwo/feed-data-poultry",
  [
    req("feeds", "feeds.json"),
    req("feedConstraints", "feed-constraints.json"),
    req("requirements", "requirements.json"),
    req("displayNames", "display-names.json"),
    req("units", "poultry-unit.json"),
    opt("feedCatalog", "derived:feeds"),
  ],
);

/** Shared global tables + general feed catalog. Standalone, no species data. */
export const shared: SpeciesDataDefinition = def(
  "shared",
  "Shared",
  "@vetwo/feed-data-shared",
  [
    req("units", "units.json"),
    req("feedUnits", "feed-units.json"),
    req("feeds", "feeds.json"),
  ],
);

/**
 * Initial data revision for the shared package, which carries no meta.json.
 * Bump manually when shared source data changes. This is bookkeeping, not
 * a scientific version.
 */
export const SHARED_DATA_VERSION = "1.0.0";

export const ALL_SPECIES: readonly SpeciesDataDefinition[] = [
  horse,
  dairy,
  beef,
  goat,
  sheep,
  rabbit,
  poultry,
];

export const ALL_DEFINITIONS: readonly SpeciesDataDefinition[] = [
  ...ALL_SPECIES,
  shared,
];
