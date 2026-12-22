#!/usr/bin/env tsx
//==========================================================================================//
//  Nutrient Requirements — Comprehensive E2E Test Runner                                   //
//  Systematically generates, executes, classifies, and reports test scenarios for the      //
//  complete nutrient requirement resolution workflow across all supported species.         //
//                                                                                          //
//  Workflow: Animal Input → Animal Status Resolver → Nutrient Requirement Resolver → Result//
//==========================================================================================//

import fs from "fs";
import path from "path";
import readline from "readline";
import { z } from "zod";
import { Quantity } from "@vetwo/units";
import { fileURLToPath } from "url";

// Portable script directory: works under both vitest (CJS interop provides
// __dirname) and direct ESM execution (tsx/node) via import.meta.dirname.
const SCRIPT_DIR: string =
  typeof __dirname !== "undefined" ? __dirname : import.meta.dirname;

import {
  resolveNutrientRequirements,
  type ResolveNutrientRequirementsOutput,
} from "../calc/requirements/workflow";
import { nutrientRequirement } from "../calc/requirements/resolver";
import { RequirementsProvider } from "../calc/requirements/provider";
import { buildRawSpeciesRequirements } from "../calc/requirements/loader";
import { resolveAnimalStatus } from "../calc/animal-status/index";
import { speciesResolverRegistry } from "../calc/animal-status/registry";
import type { SpeciesResolverConfig } from "../calc/animal-status/types";

//==========================================================================================//
//  Types                                                                                   //
//==========================================================================================//

type ScenarioCategory =
  | "success"
  | "weight_not_found"
  | "status_not_found"
  | "invalid_input"
  | "unregistered_species"
  | "weight_boundary"
  | "unit_validation"
  | "identity_validation"
  | "workflow_failure";

interface ExpectedNutrient {
  readonly key: string;
  readonly value: number;
  readonly unit: string;
}

interface ScenarioExpectation {
  readonly stage: "complete" | "animalStatus" | "nutrientRequirements";
  readonly code?: string;
  readonly statusId?: string;
  readonly weightKg?: number | undefined;
  readonly nutrients?: ExpectedNutrient[];
  readonly unitSource?: Record<string, string>;
}

interface Scenario {
  readonly id: string;
  readonly species: string;
  readonly category: ScenarioCategory;
  readonly input: Record<string, unknown>;
  readonly provider?: RequirementsProvider;
  readonly expectation: ScenarioExpectation;
  readonly sourceRecord?: {
    weightKey?: string;
    statusId: string;
    nutrients: Record<string, number>;
  };
}

interface ScenarioResult {
  readonly id: string;
  readonly species: string;
  readonly category: ScenarioCategory;
  readonly input: Record<string, unknown>;
  readonly output: ResolveNutrientRequirementsOutput;
  readonly classification:
    | "PASS"
    | "EXPECTED_REJECTION"
    | "EXPECTED_MISSING_RECORD"
    | "UNEXPECTED_FAILURE"
    | "UNEXPECTED_SUCCESS"
    | "DATA_MISMATCH"
    | "UNIT_MISMATCH"
    | "IDENTITY_MISMATCH"
    | "WORKFLOW_FAILURE"
    | "NOT_EXECUTED";
  readonly classificationReason: string;
  readonly executedAt: string;
  readonly expectedNutrients?: ExpectedNutrient[];
  readonly actualNutrients?: Map<
    string,
    { value: number; unit: string; quantityValue: number; quantityUnit: string }
  >;
  readonly mismatches?: Array<{
    nutrientKey: string;
    expectedValue?: number;
    actualValue?: number;
    expectedUnit?: string;
    actualUnit?: string;
    detail: string;
  }>;
}

interface UnitCoverageEntry {
  readonly unit: string;
  readonly usedBySpecies: string[];
  readonly parseResult: "OK" | "FAIL";
  readonly dimensionValid: boolean;
  readonly targetCompatible: boolean;
  readonly status: "supported" | "unsupported" | "mismatch";
}

interface IdentityCoverageEntry {
  readonly sourceKey: string;
  readonly inNutrientKey: boolean;
  readonly resolvedIdentity: string | undefined;
  readonly mappingMethod: "exact" | "alias" | "unresolved";
  readonly mappingRequired: boolean;
}

interface SpeciesCoverage {
  readonly species: string;
  readonly totalScenarios: number;
  readonly executedScenarios: number;
  readonly passed: number;
  readonly expectedRejections: number;
  readonly expectedMissingRecords: number;
  readonly unexpectedFailures: number;
  readonly unexpectedSuccesses: number;
  readonly dataMismatches: number;
  readonly unitMismatches: number;
  readonly identityMismatches: number;
  readonly workflowFailures: number;
  readonly notExecuted: number;
  readonly statusesTested: string[];
  readonly weightsTested: number[];
  readonly nutrientsInspected: number;
}

interface E2ERunReport {
  readonly metadata: {
    readonly runId: string;
    readonly executedAt: string;
    readonly packages: {
      "@vetwo/units": string;
      "@vetwo/nutrition-units": string;
    };
  };
  readonly summary: {
    readonly total: number;
    readonly executed: number;
    readonly passed: number;
    readonly expectedRejections: number;
    readonly expectedMissingRecords: number;
    readonly unexpectedFailures: number;
    readonly unexpectedSuccesses: number;
    readonly dataMismatches: number;
    readonly unitMismatches: number;
    readonly identityMismatches: number;
    readonly workflowFailures: number;
    readonly notExecuted: number;
    readonly verdict: "PASS" | "FAIL" | "BLOCKED";
  };
  readonly speciesCoverage: SpeciesCoverage[];
  readonly unitCoverage: UnitCoverageEntry[];
  readonly identityCoverage: IdentityCoverageEntry[];
  readonly scenarios: ScenarioResult[];
}

//==========================================================================================//
//  Constants                                                                               //
//==========================================================================================//

const SPECIES_IDS = [
  "horse",
  "dairy",
  "beef",
  "goat",
  "sheep",
  "rabbit",
  "poultry",
] as const;

type SpeciesId = (typeof SPECIES_IDS)[number];

const RUN_ID = `nutrient-e2e-${Date.now()}`;

const KNOWN_NUTRIENT_KEYS: ReadonlySet<string> = new Set([
  "cp",
  "lys",
  "methionine",
  "metCys",
  "ee",
  "cf",
  "ndf",
  "adf",
  "ash",
  "starch",
  "sugar",
  "tdn",
  "ca",
  "p",
  "availableP",
  "mg",
  "k",
  "na",
  "cl",
  "s",
  "fe",
  "mn",
  "cu",
  "zn",
  "co",
  "i",
  "se",
  "vitA",
  "vitD",
  "vitE",
  "de",
  "me",
  "nel",
  "cost",
]);

//==========================================================================================//
//  Data Loading (independent expected results)                                             //
//==========================================================================================//

interface RawRequirementsData {
  species: string;
  data: unknown;
  units: Record<string, string>;
  unitsSource: "canonical" | "generated";
}

/**
 * Normalize canonical unit strings to forms the unit engine accepts.
 * The canonical data uses a few non-parseable spellings ("Kg", "UI",
 * "% Body Weight"); map them to the engine's valid equivalents.
 */
function normalizeUnit(unit: string): string {
  switch (unit) {
    case "Kg":
      return "kg";
    case "UI":
      return "IU";
    case "% Body Weight":
      return "%";
    default:
      return unit;
  }
}

function normalizeUnits(units: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(units)) out[k] = normalizeUnit(v);
  return out;
}

function loadRequirementsData(species: string): RawRequirementsData | null {
  const pkgDir = path.resolve(
    SCRIPT_DIR,
    `../../../packages/feed-data-${species}`,
  );
  const reqPath = path.join(pkgDir, "requirements.json");
  if (!fs.existsSync(reqPath)) {
    return null;
  }
  try {
    const data = JSON.parse(fs.readFileSync(reqPath, "utf-8"));
    // Horse uses the default provider, which registers per-day units. Use the
    // generated per-day unit map for horse so scenario expectations match the
    // actual output units. Non-horse species use custom providers built with
    // canonical (base) units, so prefer canonical requirements units for them.
    const perDayUnitsPath = path.join(pkgDir, "units.json");
    let units: Record<string, string> = {};
    let unitsSource: "canonical" | "generated" = "canonical";
    if (species === "horse" && fs.existsSync(perDayUnitsPath)) {
      const pkgUnits = JSON.parse(fs.readFileSync(perDayUnitsPath, "utf-8"));
      if (
        pkgUnits?.requirements &&
        Object.keys(pkgUnits.requirements).length > 0
      ) {
        units = pkgUnits.requirements;
        unitsSource = "generated";
      }
    }
    if (species !== "horse" || Object.keys(units).length === 0) {
      // Prefer canonical per-species requirements units (data/${species}/${species}-unit.json),
      // which use the exact nutrient keys present in the requirements data.
      const canonicalUnitsPath = path.resolve(
        SCRIPT_DIR,
        `../../../data/${species}/${species}-unit.json`,
      );
      if (fs.existsSync(canonicalUnitsPath)) {
        const canonical = JSON.parse(
          fs.readFileSync(canonicalUnitsPath, "utf-8"),
        );
        if (
          canonical?.requirementsUnits &&
          Object.keys(canonical.requirementsUnits).length > 0
        ) {
          units = normalizeUnits(canonical.requirementsUnits);
          unitsSource = "canonical";
        }
      }
    }
    if (Object.keys(units).length === 0) {
      // Fall back to the generated package feed units.
      unitsSource = "generated";
      const unitsPath = path.join(pkgDir, "feedUnits.json");
      if (fs.existsSync(unitsPath)) {
        const unitsData = JSON.parse(fs.readFileSync(unitsPath, "utf-8"));
        units = unitsData.feedUnits ?? unitsData.requirements ?? {};
      }
    }
    return { species, data, units, unitsSource };
  } catch {
    return null;
  }
}

//==========================================================================================//
//  Species Data Discovery                                                                  //
//==========================================================================================//

interface SpeciesDataDiscovery {
  species: string;
  weights: number[];
  statusesByWeight: Map<number, string[]>;
  statusesWithoutWeight: string[];
  allStatuses: string[];
  allNutrients: string[];
  allUnits: string[];
  units: Record<string, string>;
  records: Array<{
    weightKey?: string;
    statusId: string;
    nutrients: Record<string, number>;
  }>;
}

function discoverSpeciesData(species: string): SpeciesDataDiscovery | null {
  const raw = loadRequirementsData(species);
  if (!raw) return null;

  const weights = new Set<number>();
  const statusesByWeight = new Map<number, Set<string>>();
  const statusesWithoutWeight = new Set<string>();
  const allStatuses = new Set<string>();
  const allNutrients = new Set<string>();
  const allUnits = new Set<string>();
  const records: Array<{
    weightKey?: string;
    statusId: string;
    nutrients: Record<string, number>;
  }> = [];

  const data = raw.data as Record<string, unknown>;

  if (species === "horse") {
    // { weight: { statusId: { nutrients } } }
    for (const [weightStr, statuses] of Object.entries(data)) {
      if (
        typeof statuses !== "object" ||
        statuses === null ||
        Array.isArray(statuses)
      )
        continue;
      const weightKg = Number(weightStr);
      if (!Number.isFinite(weightKg)) continue;
      weights.add(weightKg);
      const statusMap = statuses as Record<string, unknown>;
      const statusSet = new Set<string>();
      for (const [statusId, nutrients] of Object.entries(statusMap)) {
        if (
          typeof nutrients !== "object" ||
          nutrients === null ||
          Array.isArray(nutrients)
        )
          continue;
        allStatuses.add(statusId);
        statusSet.add(statusId);
        const n = nutrients as Record<string, number>;
        for (const [k, v] of Object.entries(n)) {
          allNutrients.add(k);
          if (typeof v === "number") allUnits.add(raw.units[k] ?? "");
        }
        records.push({ weightKey: weightStr, statusId, nutrients: n });
      }
      statusesByWeight.set(weightKg, statusSet);
    }
  } else if (species === "dairy") {
    // { statusId: { weight: { nutrients } } }
    for (const [statusId, weightsMap] of Object.entries(data)) {
      if (
        typeof weightsMap !== "object" ||
        weightsMap === null ||
        Array.isArray(weightsMap)
      )
        continue;
      allStatuses.add(statusId);
      const wMap = weightsMap as Record<string, unknown>;
      const weightList: number[] = [];
      for (const [weightStr, nutrients] of Object.entries(wMap)) {
        if (
          typeof nutrients !== "object" ||
          nutrients === null ||
          Array.isArray(nutrients)
        )
          continue;
        const weightKg = Number(weightStr);
        if (!Number.isFinite(weightKg)) continue;
        weights.add(weightKg);
        weightList.push(weightKg);
        const n = nutrients as Record<string, number>;
        for (const [k, v] of Object.entries(n)) {
          allNutrients.add(k);
          if (typeof v === "number") allUnits.add(raw.units[k] ?? "");
        }
        records.push({ weightKey: weightStr, statusId, nutrients: n });
      }
      const sl = [...allStatuses].filter((s) => s === statusId);
      // statusesByWeight tracks per weight
      for (const w of weightList) {
        const existing = statusesByWeight.get(w) ?? new Set();
        existing.add(statusId);
        statusesByWeight.set(w, existing);
      }
    }
  } else if (species === "beef") {
    // { group: { requirements: [{ weight, daily_gain, ...nutrients }, ...] } }
    for (const [group, groupData] of Object.entries(data)) {
      if (
        typeof groupData !== "object" ||
        groupData === null ||
        Array.isArray(groupData)
      )
        continue;
      const reqs = (groupData as Record<string, unknown>)["requirements"];
      if (!Array.isArray(reqs)) continue;
      for (const entry of reqs) {
        if (typeof entry !== "object" || entry === null || Array.isArray(entry))
          continue;
        const e = entry as Record<string, unknown>;
        const rawWeight = e["weight"];
        const weightKg =
          typeof rawWeight === "number" && Number.isFinite(rawWeight)
            ? rawWeight
            : undefined;
        if (weightKg !== undefined) weights.add(weightKg);
        const statusId = `${group}_${String(rawWeight)}`;
        allStatuses.add(statusId);
        const nutrientKeys = Object.keys(e).filter(
          (k) => k !== "weight" && k !== "daily_gain",
        );
        const n: Record<string, number> = {};
        for (const k of nutrientKeys) {
          const v = e[k];
          if (typeof v === "number") n[k] = v;
          allNutrients.add(k);
          if (typeof v === "number") allUnits.add(raw.units[k] ?? "");
        }
        records.push({
          weightKey: weightKg !== undefined ? String(weightKg) : undefined,
          statusId,
          nutrients: n,
        });
        if (weightKg !== undefined) {
          const existing = statusesByWeight.get(weightKg) ?? new Set();
          existing.add(statusId);
          statusesByWeight.set(weightKg, existing);
        }
      }
    }
  } else if (species === "goat") {
    // { goat_requirements: { statusId: { weight_kg: { nutrients } } }, additional_requirements: { ... } }
    const goatReq = (data as Record<string, unknown>)["goat_requirements"];
    if (
      typeof goatReq === "object" &&
      goatReq !== null &&
      !Array.isArray(goatReq)
    ) {
      for (const [statusId, weightsMap] of Object.entries(
        goatReq as Record<string, unknown>,
      )) {
        if (
          typeof weightsMap !== "object" ||
          weightsMap === null ||
          Array.isArray(weightsMap)
        )
          continue;
        allStatuses.add(statusId);
        const wMap = weightsMap as Record<string, unknown>;
        for (const [weightStr, nutrients] of Object.entries(wMap)) {
          if (
            typeof nutrients !== "object" ||
            nutrients === null ||
            Array.isArray(nutrients)
          )
            continue;
          const weightKg = Number(weightStr);
          if (!Number.isFinite(weightKg)) continue;
          weights.add(weightKg);
          const n = nutrients as Record<string, number>;
          for (const [k, v] of Object.entries(n)) {
            allNutrients.add(k);
            if (typeof v === "number") allUnits.add(raw.units[k] ?? "");
          }
          records.push({ weightKey: weightStr, statusId, nutrients: n });
          const existing = statusesByWeight.get(weightKg) ?? new Set();
          existing.add(statusId);
          statusesByWeight.set(weightKg, existing);
        }
      }
    }
    const additional = (data as Record<string, unknown>)[
      "additional_requirements"
    ];
    if (
      typeof additional === "object" &&
      additional !== null &&
      !Array.isArray(additional)
    ) {
      for (const [sectionName, sectionData] of Object.entries(
        additional as Record<string, unknown>,
      )) {
        if (
          typeof sectionData !== "object" ||
          sectionData === null ||
          Array.isArray(sectionData)
        )
          continue;
        allStatuses.add(sectionName);
        const wMap = sectionData as Record<string, unknown>;
        for (const [weightStr, nutrients] of Object.entries(wMap)) {
          if (
            typeof nutrients !== "object" ||
            nutrients === null ||
            Array.isArray(nutrients)
          )
            continue;
          const weightKg = Number(weightStr);
          if (!Number.isFinite(weightKg)) continue;
          weights.add(weightKg);
          const n = nutrients as Record<string, number>;
          for (const [k, v] of Object.entries(n)) {
            allNutrients.add(k);
            if (typeof v === "number") allUnits.add(raw.units[k] ?? "");
          }
          records.push({
            weightKey: weightStr,
            statusId: sectionName,
            nutrients: n,
          });
          const existing = statusesByWeight.get(weightKg) ?? new Set();
          existing.add(sectionName);
          statusesByWeight.set(weightKg, existing);
        }
      }
    }
  } else if (species === "sheep") {
    // { requirements: { statusId: { weight: { nutrients } } }, concentrationsPercent: { ... } }
    const requirements = (data as Record<string, unknown>)["requirements"];
    if (
      typeof requirements === "object" &&
      requirements !== null &&
      !Array.isArray(requirements)
    ) {
      for (const [statusId, weightsMap] of Object.entries(
        requirements as Record<string, unknown>,
      )) {
        if (
          typeof weightsMap !== "object" ||
          weightsMap === null ||
          Array.isArray(weightsMap)
        )
          continue;
        allStatuses.add(statusId);
        const wMap = weightsMap as Record<string, unknown>;
        for (const [weightStr, nutrients] of Object.entries(wMap)) {
          if (
            typeof nutrients !== "object" ||
            nutrients === null ||
            Array.isArray(nutrients)
          )
            continue;
          const weightKg = Number(weightStr);
          if (!Number.isFinite(weightKg)) continue;
          weights.add(weightKg);
          const n = nutrients as Record<string, number>;
          for (const [k, v] of Object.entries(n)) {
            allNutrients.add(k);
            if (typeof v === "number") allUnits.add(raw.units[k] ?? "");
          }
          records.push({ weightKey: weightStr, statusId, nutrients: n });
          const existing = statusesByWeight.get(weightKg) ?? new Set();
          existing.add(statusId);
          statusesByWeight.set(weightKg, existing);
        }
      }
    }
  } else if (species === "rabbit") {
    // { statusId: { nutrient: value } } — weightless
    for (const [statusId, nutrients] of Object.entries(data)) {
      if (
        typeof nutrients !== "object" ||
        nutrients === null ||
        Array.isArray(nutrients)
      )
        continue;
      allStatuses.add(statusId);
      statusesWithoutWeight.add(statusId);
      const n = nutrients as Record<string, number>;
      for (const [k, v] of Object.entries(n)) {
        allNutrients.add(k);
        if (typeof v === "number") allUnits.add(raw.units[k] ?? "");
      }
      records.push({ weightKey: undefined, statusId, nutrients: n });
    }
  } else if (species === "poultry") {
    // {} — empty placeholder
    // No records
  }

  return {
    species,
    weights: [...weights].sort((a, b) => a - b),
    statusesByWeight: new Map(
      [...statusesByWeight.entries()].map(([w, s]) => [w, [...s].sort()]),
    ),
    statusesWithoutWeight: [...statusesWithoutWeight].sort(),
    allStatuses: [...allStatuses].sort(),
    allNutrients: [...allNutrients].sort(),
    allUnits: [...allUnits].filter((u) => u.length > 0).sort(),
    units: raw.units,
    records,
  };
}

//==========================================================================================//
//  Mock Resolver Registration                                                              //
//==========================================================================================//

function registerMockResolverIfAbsent(species: string, statusId: string): void {
  if (speciesResolverRegistry.has(species)) return;
  registerGenericMockResolver(species, [statusId], statusId);
}

/**
 * Register a generic per-species mock resolver that resolves to an optional
 * `statusId` supplied in the input (falling back to `defaultStatusId`), and
 * declares every status in `allStatuses` as valid definitions. This lets a
 * single per-species resolver serve per-record scenarios that each request a
 * specific statusId via the input.
 */
function registerGenericMockResolver(
  species: string,
  allStatuses: string[],
  defaultStatusId: string,
): void {
  if (speciesResolverRegistry.has(species)) return;
  const definitions: Record<string, unknown> = {};
  for (const s of allStatuses) definitions[s] = {};
  const config: SpeciesResolverConfig = {
    species: species as any,
    parameterSchema: z.object({ statusId: z.string().optional() }),
    requiredParameters: [],
    optionalParameters: [],
    resolveStatusId: (params: Record<string, unknown>) => ({
      statusId: (params.statusId as string | undefined) ?? defaultStatusId,
    }),
    loadDefinitions: () => definitions,
  };
  speciesResolverRegistry.register(config);
}

//==========================================================================================//
//  Custom Provider Building                                                                //
//==========================================================================================//

function buildCustomProvider(
  species: string,
  statusId: string,
  weightKey: string | number | undefined,
  nutrients: Record<string, number>,
  units: Record<string, string>,
): RequirementsProvider {
  const provider = new RequirementsProvider();

  let data: Record<string, unknown>;
  switch (species) {
    case "horse":
      data = { [String(weightKey)]: { [statusId]: nutrients } };
      break;
    case "dairy":
      data = { [statusId]: { [String(weightKey)]: nutrients } };
      break;
    case "goat":
      data = {
        goat_requirements: { [statusId]: { [String(weightKey)]: nutrients } },
      };
      break;
    case "sheep":
      data = {
        requirements: { [statusId]: { [String(weightKey)]: nutrients } },
      };
      break;
    case "rabbit":
      data = { [statusId]: nutrients };
      break;
    case "beef":
      data = {
        heifer: {
          requirements: [{ weight: Number(weightKey), ...nutrients }],
        },
      };
      break;
    case "poultry":
      data = {};
      break;
    default:
      data = { [String(weightKey)]: { [statusId]: nutrients } };
  }

  provider.register(
    species as any,
    buildRawSpeciesRequirements(species as any, data, units, "1.0.0"),
  );
  return provider;
}

//==========================================================================================//
//  Scenario Generation                                                                     //
//==========================================================================================//

let scenarioCounter = 0;

function nextScenarioId(species: string, category: string): string {
  scenarioCounter += 1;
  return `NRE2E-${species.toUpperCase()}-${scenarioCounter.toString().padStart(4, "0")}`;
}

function generateScenarios(): Scenario[] {
  const scenarios: Scenario[] = [];

  for (const species of SPECIES_IDS) {
    const discovery = discoverSpeciesData(species);
    if (!discovery) continue;

    // Register a generic mock resolver for non-horse species (resolves an
    // optional per-record statusId from the input; declares all statuses).
    if (species !== "horse") {
      registerGenericMockResolver(
        species,
        discovery.allStatuses,
        discovery.allStatuses[0]!,
      );
    }

    // --- Successful scenarios ---
    for (const rec of discovery.records) {
      // Horse uses the real resolver, which derives the statusId from the
      // input (age/production/maintenance). The success scenarios below use a
      // fixed adult input, so only the record whose statusId that input
      // resolves to ("adult_average") matches; other statuses would mismatch.
      if (species === "horse" && rec.statusId !== "adult_average") continue;
      const weightKg =
        rec.weightKey === undefined ? undefined : Number(rec.weightKey);
      const input: Record<string, unknown> = {
        species,
        season: "summer",
        weightKg: weightKg ?? 100,
      };
      if (species === "horse") {
        // Add age for horse resolver
        input["ageInMonths"] = 36;
        input["productionCategory"] = "maintained";
        input["maintenanceLevel"] = "average";
      } else {
        // Non-horse: supply the record's statusId so the generic mock resolver
        // returns the same statusId that the per-record custom provider has.
        input["statusId"] = rec.statusId;
      }

      scenarios.push({
        id: nextScenarioId(species, "success"),
        species,
        category: "success",
        input,
        provider:
          species !== "horse"
            ? buildCustomProvider(
                species,
                rec.statusId,
                rec.weightKey ?? 100,
                rec.nutrients,
                discovery.units,
              )
            : undefined,
        expectation: {
          stage: "complete",
          statusId: rec.statusId,
          weightKg,
          nutrients: Object.entries(rec.nutrients).map(([k, v]) => ({
            key: k,
            value: v,
            unit: discovery.units[k] ?? "",
          })),
        },
        sourceRecord: rec,
      });
    }

    // --- Weight not found ---
    if (discovery.weights.length > 0) {
      const missingWeight = Math.max(...discovery.weights) + 100;
      const input: Record<string, unknown> = {
        species,
        season: "summer",
        weightKg: missingWeight,
      };
      if (species === "horse") {
        input["ageInMonths"] = 36;
        input["productionCategory"] = "maintained";
        input["maintenanceLevel"] = "average";
      } else if (discovery.records.length > 0) {
        // Non-horse: register the species via a custom provider built from a
        // real record (so the species resolves), but keep the input weight
        // missing so the lookup returns WEIGHT_NOT_FOUND rather than
        // UNREGISTERED_SPECIES.
        input["statusId"] = discovery.records[0]!.statusId;
      }
      scenarios.push({
        id: nextScenarioId(species, "weight_not_found"),
        species,
        category: "weight_not_found",
        input,
        provider:
          species !== "horse" && discovery.records.length > 0
            ? buildCustomProvider(
                species,
                discovery.records[0]!.statusId,
                discovery.records[0]!.weightKey ?? 100,
                discovery.records[0]!.nutrients,
                discovery.units,
              )
            : undefined,
        expectation: {
          stage: "nutrientRequirements",
          code: "WEIGHT_NOT_FOUND",
        },
      });
    }

    // --- Weight boundary: zero ---
    const inputZero: Record<string, unknown> = {
      species,
      season: "summer",
      weightKg: 0,
    };
    if (species === "horse") {
      inputZero["ageInMonths"] = 36;
      inputZero["productionCategory"] = "maintained";
      inputZero["maintenanceLevel"] = "average";
    }
    scenarios.push({
      id: nextScenarioId(species, "weight_boundary"),
      species,
      category: "weight_boundary",
      input: inputZero,
      expectation: {
        stage: "animalStatus",
        code: "INVALID_PARAMETERS",
      },
    });

    // --- Weight boundary: negative ---
    const inputNeg: Record<string, unknown> = {
      species,
      season: "summer",
      weightKg: -50,
    };
    if (species === "horse") {
      inputNeg["ageInMonths"] = 36;
      inputNeg["productionCategory"] = "maintained";
      inputNeg["maintenanceLevel"] = "average";
    }
    scenarios.push({
      id: nextScenarioId(species, "weight_boundary"),
      species,
      category: "weight_boundary",
      input: inputNeg,
      expectation: {
        stage: "animalStatus",
        code: "INVALID_PARAMETERS",
      },
    });

    // --- Weight boundary: NaN ---
    const inputNaN: Record<string, unknown> = {
      species,
      season: "summer",
      weightKg: NaN,
    };
    if (species === "horse") {
      inputNaN["ageInMonths"] = 36;
      inputNaN["productionCategory"] = "maintained";
      inputNaN["maintenanceLevel"] = "average";
    }
    scenarios.push({
      id: nextScenarioId(species, "weight_boundary"),
      species,
      category: "weight_boundary",
      input: inputNaN,
      expectation: {
        stage: "animalStatus",
        code: "INVALID_PARAMETERS",
      },
    });

    // --- Weight boundary: Infinity ---
    const inputInf: Record<string, unknown> = {
      species,
      season: "summer",
      weightKg: Infinity,
    };
    if (species === "horse") {
      inputInf["ageInMonths"] = 36;
      inputInf["productionCategory"] = "maintained";
      inputInf["maintenanceLevel"] = "average";
    }
    scenarios.push({
      id: nextScenarioId(species, "weight_boundary"),
      species,
      category: "weight_boundary",
      input: inputInf,
      expectation: {
        stage: "animalStatus",
        code: "INVALID_PARAMETERS",
      },
    });
  }

  // --- Unregistered species (single scenario, outside per-species loop) ---
  scenarios.push({
    id: nextScenarioId("camel", "unregistered_species"),
    species: "camel",
    category: "unregistered_species",
    input: {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    },
    expectation: {
      stage: "animalStatus",
      code: "UNREGISTERED_SPECIES",
    },
  });

  // Horse-specific: weight below minimum (200)
  scenarios.push({
    id: nextScenarioId("horse", "weight_boundary"),
    species: "horse",
    category: "weight_boundary",
    input: {
      species: "horse",
      season: "summer",
      weightKg: 100,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    },
    expectation: {
      stage: "nutrientRequirements",
      code: "WEIGHT_NOT_FOUND",
    },
  });

  // Horse-specific: missing ageInMonths
  scenarios.push({
    id: nextScenarioId("horse", "invalid_input"),
    species: "horse",
    category: "invalid_input",
    input: {
      species: "horse",
      season: "summer",
      weightKg: 200,
    },
    expectation: {
      stage: "animalStatus",
      code: "MISSING_REQUIRED_PARAMETER",
    },
  });

  // Horse-specific: age below formulation minimum
  scenarios.push({
    id: nextScenarioId("horse", "invalid_input"),
    species: "horse",
    category: "invalid_input",
    input: {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 2,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    },
    expectation: {
      stage: "animalStatus",
      code: "AGE_BELOW_FORMULATION_MINIMUM",
    },
  });

  return scenarios;
}

//==========================================================================================//
//  Scenario Execution                                                                      //
//==========================================================================================//

function classifyScenario(
  scenario: Scenario,
  output: ResolveNutrientRequirementsOutput,
): ScenarioResult {
  const now = new Date().toISOString();
  const base: ScenarioResult = {
    id: scenario.id,
    species: scenario.species,
    category: scenario.category,
    input: scenario.input,
    output,
    classification: "NOT_EXECUTED",
    classificationReason: "",
    executedAt: now,
  };

  if (!output.ok && output.stage === "animalStatus") {
    // Animal status stage failed
    const exp = scenario.expectation;
    if (exp.stage === "animalStatus" && exp.code === output.code) {
      return {
        ...base,
        classification: "EXPECTED_REJECTION",
        classificationReason: `Correctly rejected at animalStatus stage with code ${output.code}`,
        executedAt: now,
      };
    }
    return {
      ...base,
      classification: "UNEXPECTED_FAILURE",
      classificationReason: `Unexpected failure at animalStatus stage: ${output.code} - ${output.message}`,
      executedAt: now,
    };
  }

  if (!output.ok && output.stage === "nutrientRequirements") {
    const exp = scenario.expectation;
    if (exp.stage === "nutrientRequirements" && exp.code === output.code) {
      return {
        ...base,
        classification: "EXPECTED_REJECTION",
        classificationReason: `Correctly rejected at nutrientRequirements stage with code ${output.code}`,
        executedAt: now,
      };
    }
    return {
      ...base,
      classification: "UNEXPECTED_FAILURE",
      classificationReason: `Unexpected failure at nutrientRequirements stage: ${output.code} - ${output.message}`,
      executedAt: now,
    };
  }

  if (output.ok && output.stage === "complete") {
    const exp = scenario.expectation;
    if (exp.stage !== "complete") {
      return {
        ...base,
        classification: "UNEXPECTED_SUCCESS",
        classificationReason: `Expected rejection at ${exp.stage} but got success`,
        executedAt: now,
      };
    }

    // Verify status
    if (exp.statusId && output.status !== exp.statusId) {
      return {
        ...base,
        classification: "WORKFLOW_FAILURE",
        classificationReason: `Expected status ${exp.statusId}, got ${output.status}`,
        executedAt: now,
      };
    }

    // Verify weight
    if (exp.weightKg !== undefined && output.weightKg !== exp.weightKg) {
      return {
        ...base,
        classification: "WORKFLOW_FAILURE",
        classificationReason: `Expected weightKg ${exp.weightKg}, got ${output.weightKg}`,
        executedAt: now,
      };
    }

    // Verify nutrients against source (independent expected results)
    const mismatches: ScenarioResult["mismatches"] = [];
    const actualNutrients = new Map<
      string,
      {
        value: number;
        unit: string;
        quantityValue: number;
        quantityUnit: string;
      }
    >();

    if (exp.nutrients) {
      for (const expNut of exp.nutrients) {
        const actual = output.requirements.get(expNut.key);
        if (!actual) {
          mismatches.push({
            nutrientKey: expNut.key,
            expectedValue: expNut.value,
            actualValue: undefined,
            expectedUnit: expNut.unit,
            actualUnit: undefined,
            detail: `Expected nutrient ${expNut.key} not found in result`,
          });
          continue;
        }
        actualNutrients.set(expNut.key, {
          value: actual.value,
          unit: actual.unit,
          quantityValue: actual.quantity.value,
          quantityUnit: actual.quantity.unit.symbol,
        });

        let expectedValue = expNut.value;
        let expectedUnit = expNut.unit;
        if (expNut.key === "cp") {
          const massUnit =
            actual.sourceUnit === "g/day" ? "g" : actual.sourceUnit;
          if (massUnit) {
            expectedValue = Quantity.of(expNut.value, massUnit).to("kg").value;
            if (
              expNut.unit === actual.sourceUnit ||
              expNut.unit === massUnit ||
              (massUnit === "g" && expNut.unit === "g/day")
            ) {
              expectedUnit = "kg";
            }
          }
        } else if (expNut.key === "de" && actual.sourceUnit === "Mcal/day") {
          const actualWeight = (scenario.input as Record<string, unknown>)[
            "weightKg"
          ];
          if (
            typeof actualWeight === "number" &&
            Number.isFinite(actualWeight) &&
            actualWeight > 0
          ) {
            expectedValue = Quantity.of(expNut.value, "Mcal").divide(
              Quantity.of(actualWeight, "kg"),
            ).value;
            if (expNut.unit === actual.sourceUnit) expectedUnit = "Mcal/kg";
          }
        }

        if (actual.value !== expectedValue) {
          mismatches.push({
            nutrientKey: expNut.key,
            expectedValue,
            actualValue: actual.value,
            expectedUnit,
            actualUnit: actual.unit,
            detail: `Value mismatch: expected ${expectedValue}, got ${actual.value}`,
          });
        }
        if (actual.unit !== expectedUnit) {
          mismatches.push({
            nutrientKey: expNut.key,
            expectedValue,
            actualValue: actual.value,
            expectedUnit,
            actualUnit: actual.unit,
            detail: `Unit mismatch: expected ${expectedUnit}, got ${actual.unit}`,
          });
        }
        if (actual.quantity.value !== expectedValue) {
          mismatches.push({
            nutrientKey: expNut.key,
            expectedValue,
            actualValue: actual.value,
            expectedUnit,
            actualUnit: actual.unit,
            detail: `Quantity value mismatch: expected ${expectedValue}, got ${actual.quantity.value}`,
          });
        }
        if (actual.quantity.unit.symbol !== expectedUnit) {
          mismatches.push({
            nutrientKey: expNut.key,
            expectedValue,
            actualValue: actual.value,
            expectedUnit,
            actualUnit: actual.unit,
            detail: `Quantity unit mismatch: expected ${expectedUnit}, got ${actual.quantity.unit.symbol}`,
          });
        }
      }

      // Check for extra nutrients not in expectation (shouldn't happen for custom providers)
      for (const [key] of output.requirements) {
        if (!exp.nutrients.some((n) => n.key === key)) {
          mismatches.push({
            nutrientKey: key,
            expectedValue: undefined,
            actualValue: output.requirements.get(key)?.value,
            expectedUnit: undefined,
            actualUnit: output.requirements.get(key)?.unit,
            detail: `Unexpected extra nutrient ${key} in result`,
          });
        }
      }
    }

    if (mismatches.length > 0) {
      const dataMismatches = mismatches.filter(
        (m) =>
          m.detail.includes("Value mismatch") || m.detail.includes("not found"),
      );
      const unitMismatches = mismatches.filter((m) =>
        m.detail.includes("Unit mismatch"),
      );
      const identityMismatches = mismatches.filter((m) =>
        m.detail.includes("Quantity"),
      );

      if (dataMismatches.length > 0 || unitMismatches.length > 0) {
        let classification: ScenarioResult["classification"] = "DATA_MISMATCH";
        if (unitMismatches.length > 0 && dataMismatches.length === 0) {
          classification = "UNIT_MISMATCH";
        }
        return {
          ...base,
          classification,
          classificationReason: `${mismatches.length} nutrient mismatch(es) found`,
          executedAt: now,
          expectedNutrients: exp.nutrients,
          actualNutrients,
          mismatches,
        };
      }

      return {
        ...base,
        classification: "IDENTITY_MISMATCH",
        classificationReason: `${mismatches.length} identity/quantity mismatch(es) found`,
        executedAt: now,
        expectedNutrients: exp.nutrients,
        actualNutrients,
        mismatches,
      };
    }

    return {
      ...base,
      classification: "PASS",
      classificationReason: "All checks passed",
      executedAt: now,
      expectedNutrients: exp.nutrients,
      actualNutrients,
    };
  }

  return {
    ...base,
    classification: "UNEXPECTED_FAILURE",
    classificationReason: `Unknown output state: ok=${output.ok}, stage=${output.stage}`,
    executedAt: now,
  };
}

//==========================================================================================//
//  Unit Coverage Audit                                                                     //
//==========================================================================================//

function auditUnitCoverage(): UnitCoverageEntry[] {
  const units = new Set<string>();
  const unitSpecies = new Map<string, Set<string>>();

  for (const species of SPECIES_IDS) {
    const discovery = discoverSpeciesData(species);
    if (!discovery) continue;
    for (const u of discovery.allUnits) {
      units.add(u);
      if (!unitSpecies.has(u)) unitSpecies.set(u, new Set());
      unitSpecies.get(u)!.add(species);
    }
  }

  const entries: UnitCoverageEntry[] = [];
  for (const unit of [...units].sort()) {
    let parseResult: "OK" | "FAIL" = "FAIL";
    let dimensionValid = false;
    let targetCompatible = false;
    let status: "supported" | "unsupported" | "mismatch" = "unsupported";

    try {
      // @ts-ignore - dynamic import
      const { parseUnit, Quantity } = require("@vetwo/units");
      const unitObj = parseUnit(unit);
      parseResult = "OK";
      dimensionValid = true;
      status = "supported";
      // Try creating a quantity
      try {
        const q = Quantity.of(1, unit);
        targetCompatible = true;
      } catch {
        targetCompatible = false;
      }
    } catch {
      parseResult = "FAIL";
      status = "unsupported";
    }

    entries.push({
      unit,
      usedBySpecies: [...(unitSpecies.get(unit) ?? [])].sort(),
      parseResult,
      dimensionValid,
      targetCompatible,
      status,
    });
  }
  return entries;
}

//==========================================================================================//
//  Identity Coverage Audit                                                                 //
//==========================================================================================//

function auditIdentityCoverage(): IdentityCoverageEntry[] {
  const allKeys = new Set<string>();
  for (const species of SPECIES_IDS) {
    const discovery = discoverSpeciesData(species);
    if (!discovery) continue;
    for (const k of discovery.allNutrients) allKeys.add(k);
  }

  const entries: IdentityCoverageEntry[] = [];
  for (const key of [...allKeys].sort()) {
    const inNutrientKey = KNOWN_NUTRIENT_KEYS.has(key);
    const resolvedIdentity = inNutrientKey ? key : undefined;
    entries.push({
      sourceKey: key,
      inNutrientKey,
      resolvedIdentity,
      mappingMethod: inNutrientKey ? "exact" : "unresolved",
      mappingRequired: !inNutrientKey,
    });
  }
  return entries;
}

//==========================================================================================//
//  Report Generation                                                                       //
//==========================================================================================//

function generateReport(results: ScenarioResult[]): E2ERunReport {
  const speciesCoverage: SpeciesCoverage[] = [];
  for (const species of SPECIES_IDS) {
    const speciesResults = results.filter((r) => r.species === species);
    const passed = speciesResults.filter(
      (r) => r.classification === "PASS",
    ).length;
    const expectedRejections = speciesResults.filter(
      (r) => r.classification === "EXPECTED_REJECTION",
    ).length;
    const expectedMissingRecords = speciesResults.filter(
      (r) => r.classification === "EXPECTED_MISSING_RECORD",
    ).length;
    const unexpectedFailures = speciesResults.filter(
      (r) => r.classification === "UNEXPECTED_FAILURE",
    ).length;
    const unexpectedSuccesses = speciesResults.filter(
      (r) => r.classification === "UNEXPECTED_SUCCESS",
    ).length;
    const dataMismatches = speciesResults.filter(
      (r) => r.classification === "DATA_MISMATCH",
    ).length;
    const unitMismatches = speciesResults.filter(
      (r) => r.classification === "UNIT_MISMATCH",
    ).length;
    const identityMismatches = speciesResults.filter(
      (r) => r.classification === "IDENTITY_MISMATCH",
    ).length;
    const workflowFailures = speciesResults.filter(
      (r) => r.classification === "WORKFLOW_FAILURE",
    ).length;
    const notExecuted = speciesResults.filter(
      (r) => r.classification === "NOT_EXECUTED",
    ).length;

    const statusesTested = [
      ...new Set(
        speciesResults
          .filter((r) => r.classification === "PASS")
          .map((r) =>
            r.output.ok && r.output.stage === "complete" ? r.output.status : "",
          ),
      ),
    ]
      .filter(Boolean)
      .filter((s): s is string => s.length > 0);
    const weightsTested = [
      ...new Set(
        speciesResults
          .filter((r) => r.classification === "PASS")
          .map((r) =>
            r.output.ok && r.output.stage === "complete"
              ? r.output.weightKg
              : undefined,
          ),
      ),
    ].filter((w): w is number => w !== undefined);
    let nutrientsInspected = 0;
    for (const r of speciesResults) {
      if (r.actualNutrients) nutrientsInspected += r.actualNutrients.size;
    }

    speciesCoverage.push({
      species,
      totalScenarios: speciesResults.length,
      executedScenarios: speciesResults.length - notExecuted,
      passed,
      expectedRejections,
      expectedMissingRecords,
      unexpectedFailures,
      unexpectedSuccesses,
      dataMismatches,
      unitMismatches,
      identityMismatches,
      workflowFailures,
      notExecuted,
      statusesTested,
      weightsTested,
      nutrientsInspected,
    });
  }

  const total = results.length;
  const executed = results.filter(
    (r) => r.classification !== "NOT_EXECUTED",
  ).length;
  const passed = results.filter((r) => r.classification === "PASS").length;
  const expectedRejections = results.filter(
    (r) => r.classification === "EXPECTED_REJECTION",
  ).length;
  const expectedMissingRecords = results.filter(
    (r) => r.classification === "EXPECTED_MISSING_RECORD",
  ).length;
  const unexpectedFailures = results.filter(
    (r) => r.classification === "UNEXPECTED_FAILURE",
  ).length;
  const unexpectedSuccesses = results.filter(
    (r) => r.classification === "UNEXPECTED_SUCCESS",
  ).length;
  const dataMismatches = results.filter(
    (r) => r.classification === "DATA_MISMATCH",
  ).length;
  const unitMismatches = results.filter(
    (r) => r.classification === "UNIT_MISMATCH",
  ).length;
  const identityMismatches = results.filter(
    (r) => r.classification === "IDENTITY_MISMATCH",
  ).length;
  const workflowFailures = results.filter(
    (r) => r.classification === "WORKFLOW_FAILURE",
  ).length;
  const notExecuted = results.filter(
    (r) => r.classification === "NOT_EXECUTED",
  ).length;

  const hasFailures =
    unexpectedFailures > 0 ||
    unexpectedSuccesses > 0 ||
    dataMismatches > 0 ||
    unitMismatches > 0 ||
    identityMismatches > 0 ||
    workflowFailures > 0;

  const verdict: "PASS" | "FAIL" | "BLOCKED" = hasFailures ? "FAIL" : "PASS";

  return {
    metadata: {
      runId: RUN_ID,
      executedAt: new Date().toISOString(),
      packages: {
        "@vetwo/units": "1.0.0",
        "@vetwo/nutrition-units": "1.0.0",
      },
    },
    summary: {
      total,
      executed,
      passed,
      expectedRejections,
      expectedMissingRecords,
      unexpectedFailures,
      unexpectedSuccesses,
      dataMismatches,
      unitMismatches,
      identityMismatches,
      workflowFailures,
      notExecuted,
      verdict,
    },
    speciesCoverage,
    unitCoverage: auditUnitCoverage(),
    identityCoverage: auditIdentityCoverage(),
    scenarios: results,
  };
}

//==========================================================================================//
//  TUI Output                                                                              //
//==========================================================================================//

function printTUI(report: E2ERunReport): void {
  const { summary, speciesCoverage, unitCoverage, identityCoverage } = report;

  console.log(
    "\n================================================================",
  );
  console.log("  NUTRIENT REQUIREMENTS — E2E TEST REPORT");
  console.log(
    "================================================================",
  );
  console.log(`  Run ID: ${report.metadata.runId}`);
  console.log(`  Executed: ${report.metadata.executedAt}`);
  console.log("");

  console.log("  OVERALL SUMMARY");
  console.log("  ------------------------------------------------------------");
  console.log(`  Total scenarios:    ${summary.total}`);
  console.log(`  Executed:           ${summary.executed}`);
  console.log(`  Passed:             ${summary.passed}`);
  console.log(`  Expected rejections: ${summary.expectedRejections}`);
  console.log(`  Expected missing:   ${summary.expectedMissingRecords}`);
  console.log(`  Unexpected failures: ${summary.unexpectedFailures}`);
  console.log(`  Unexpected successes: ${summary.unexpectedSuccesses}`);
  console.log(`  Data mismatches:    ${summary.dataMismatches}`);
  console.log(`  Unit mismatches:    ${summary.unitMismatches}`);
  console.log(`  Identity mismatches: ${summary.identityMismatches}`);
  console.log(`  Workflow failures:  ${summary.workflowFailures}`);
  console.log(`  Not executed:       ${summary.notExecuted}`);
  console.log(`  Verdict:            ${summary.verdict}`);
  console.log("");

  console.log("  SPECIES COVERAGE");
  console.log("  ------------------------------------------------------------");
  for (const sc of speciesCoverage) {
    console.log(`  ${sc.species}:`);
    console.log(
      `    Total: ${sc.totalScenarios}, Passed: ${sc.passed}, ` +
        `Rejections: ${sc.expectedRejections}, Unexpected failures: ${sc.unexpectedFailures}, ` +
        `Data mismatches: ${sc.dataMismatches}, Unit mismatches: ${sc.unitMismatches}`,
    );
    console.log(
      `    Statuses tested: ${sc.statusesTested.length}, ` +
        `Weights tested: ${sc.weightsTested.length}, Nutrients inspected: ${sc.nutrientsInspected}`,
    );
  }
  console.log("");

  console.log("  UNIT COVERAGE");
  console.log("  ------------------------------------------------------------");
  for (const uc of unitCoverage) {
    console.log(
      `  ${uc.unit} (${uc.usedBySpecies.join(", ")}) — parse: ${uc.parseResult}, ` +
        `dim: ${uc.dimensionValid}, target: ${uc.targetCompatible}, status: ${uc.status}`,
    );
  }
  console.log("");

  console.log("  IDENTITY COVERAGE");
  console.log("  ------------------------------------------------------------");
  for (const ic of identityCoverage) {
    console.log(
      `  ${ic.sourceKey} — in NutrientKey: ${ic.inNutrientKey}, ` +
        `resolved: ${ic.resolvedIdentity ?? "undefined"}, method: ${ic.mappingMethod}`,
    );
  }
  console.log("");

  console.log("  UNEXPECTED FAILURES");
  console.log("  ------------------------------------------------------------");
  const failures = report.scenarios.filter(
    (r) =>
      r.classification === "UNEXPECTED_FAILURE" ||
      r.classification === "UNEXPECTED_SUCCESS" ||
      r.classification === "DATA_MISMATCH" ||
      r.classification === "UNIT_MISMATCH" ||
      r.classification === "IDENTITY_MISMATCH" ||
      r.classification === "WORKFLOW_FAILURE",
  );
  if (failures.length === 0) {
    console.log("  None.");
  } else {
    for (const f of failures) {
      console.log(
        `  [${f.id}] ${f.species} — ${f.classification}: ${f.classificationReason}`,
      );
    }
  }
  console.log(
    "================================================================\n",
  );
}

//==========================================================================================//
//  Main                                                                                   //
//==========================================================================================//

function parseArgs(argv: string[]): {
  species?: string[];
  category?: string[];
  smoke: boolean;
  json: boolean;
  output?: string;
} {
  const result: {
    species?: string[];
    category?: string[];
    smoke: boolean;
    json: boolean;
    output?: string;
  } = { smoke: false, json: false };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--species" && i + 1 < argv.length) {
      result.species = argv[++i]!.split(",");
    } else if (arg === "--category" && i + 1 < argv.length) {
      result.category = argv[++i]!.split(",");
    } else if (arg === "--smoke") {
      result.smoke = true;
    } else if (arg === "--json") {
      result.json = true;
    } else if (arg === "--output" && i + 1 < argv.length) {
      result.output = argv[++i]!;
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: nutrient-requirements-e2e-runner.ts [options]");
      console.log("  --species <list>   Comma-separated species filter");
      console.log("  --category <list>  Comma-separated category filter");
      console.log("  --smoke            Run smoke test subset");
      console.log("  --json             Output JSON report");
      console.log("  --output <path>    Write JSON report to file");
      process.exit(0);
    }
  }
  return result;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  let scenarios = generateScenarios();

  // Apply filters
  if (args.species) {
    scenarios = scenarios.filter((s) => args.species!.includes(s.species));
  }
  if (args.category) {
    scenarios = scenarios.filter((s) => args.category!.includes(s.category));
  }
  if (args.smoke) {
    // Smoke test: one success per species + key failure scenarios
    const smoke: Scenario[] = [];
    for (const species of SPECIES_IDS) {
      const success = scenarios.find(
        (s) => s.species === species && s.category === "success",
      );
      if (success) smoke.push(success);
    }
    // Add key failure scenarios
    smoke.push(
      ...scenarios.filter((s) => s.category === "unregistered_species"),
      ...scenarios.filter(
        (s) => s.category === "invalid_input" && s.species === "horse",
      ),
      ...scenarios.filter(
        (s) => s.category === "weight_boundary" && s.species === "horse",
      ),
    );
    scenarios = smoke;
  }

  // Execute scenarios
  const results: ScenarioResult[] = [];
  for (const scenario of scenarios) {
    try {
      const output = resolveNutrientRequirements(
        scenario.input as any,
        scenario.provider,
      );
      results.push(classifyScenario(scenario, output));
    } catch (error) {
      results.push({
        id: scenario.id,
        species: scenario.species,
        category: scenario.category,
        input: scenario.input,
        output: {
          ok: false,
          stage: "nutrientRequirements",
          code: "UNEXPECTED_EXCEPTION",
          message: error instanceof Error ? error.message : String(error),
          details: {},
        },
        classification: "UNEXPECTED_FAILURE",
        classificationReason: `Threw exception: ${error instanceof Error ? error.message : String(error)}`,
        executedAt: new Date().toISOString(),
      });
    }
  }

  const report = generateReport(results);
  printTUI(report);

  if (args.json || args.output) {
    const json = JSON.stringify(report, null, 2);
    if (args.output) {
      fs.writeFileSync(args.output, json);
      console.log(`JSON report written to: ${args.output}`);
    } else {
      console.log(json);
    }
  }

  process.exit(report.summary.verdict === "PASS" ? 0 : 1);
}

//==========================================================================================//
//  Exports for testing                                                                     //
//==========================================================================================//

export {
  generateScenarios,
  classifyScenario,
  discoverSpeciesData,
  auditUnitCoverage,
  auditIdentityCoverage,
  generateReport,
  buildCustomProvider,
  registerMockResolverIfAbsent,
  nextScenarioId,
  type Scenario,
  type ScenarioResult,
  type E2ERunReport,
  type UnitCoverageEntry,
  type IdentityCoverageEntry,
  type SpeciesCoverage,
};

// Only run the E2E runner when this script is invoked directly as a CLI
// entry point. When imported by a test runner (vitest, Bun test, etc.), main()
// must not execute: it has side effects (process exit, mock resolver
// registration) that would leak into unrelated test files.
const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  main().catch((error) => {
    console.error("Runner failed:", error);
    process.exit(2);
  });
}
