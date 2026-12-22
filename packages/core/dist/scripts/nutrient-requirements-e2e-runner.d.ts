#!/usr/bin/env tsx
import { type ResolveNutrientRequirementsOutput } from "../calc/requirements/workflow";
import { RequirementsProvider } from "../calc/requirements/provider";
type ScenarioCategory = "success" | "weight_not_found" | "status_not_found" | "invalid_input" | "unregistered_species" | "weight_boundary" | "unit_validation" | "identity_validation" | "workflow_failure";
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
    readonly classification: "PASS" | "EXPECTED_REJECTION" | "EXPECTED_MISSING_RECORD" | "UNEXPECTED_FAILURE" | "UNEXPECTED_SUCCESS" | "DATA_MISMATCH" | "UNIT_MISMATCH" | "IDENTITY_MISMATCH" | "WORKFLOW_FAILURE" | "NOT_EXECUTED";
    readonly classificationReason: string;
    readonly executedAt: string;
    readonly expectedNutrients?: ExpectedNutrient[];
    readonly actualNutrients?: Map<string, {
        value: number;
        unit: string;
        quantityValue: number;
        quantityUnit: string;
    }>;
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
declare function discoverSpeciesData(species: string): SpeciesDataDiscovery | null;
declare function registerMockResolverIfAbsent(species: string, statusId: string): void;
declare function buildCustomProvider(species: string, statusId: string, weightKey: string | number | undefined, nutrients: Record<string, number>, units: Record<string, string>): RequirementsProvider;
declare function nextScenarioId(species: string, category: string): string;
declare function generateScenarios(): Scenario[];
declare function classifyScenario(scenario: Scenario, output: ResolveNutrientRequirementsOutput): ScenarioResult;
declare function auditUnitCoverage(): UnitCoverageEntry[];
declare function auditIdentityCoverage(): IdentityCoverageEntry[];
declare function generateReport(results: ScenarioResult[]): E2ERunReport;
export { generateScenarios, classifyScenario, discoverSpeciesData, auditUnitCoverage, auditIdentityCoverage, generateReport, buildCustomProvider, registerMockResolverIfAbsent, nextScenarioId, type Scenario, type ScenarioResult, type E2ERunReport, type UnitCoverageEntry, type IdentityCoverageEntry, type SpeciesCoverage, };
//# sourceMappingURL=nutrient-requirements-e2e-runner.d.ts.map