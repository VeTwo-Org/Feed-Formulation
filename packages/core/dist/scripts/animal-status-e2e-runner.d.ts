#!/usr/bin/env tsx
import { type AnimalStatusResult } from "../calc/animal-status";
type E2EExpectedOutcome = {
    readonly kind: "success";
    readonly statusId: string;
    readonly reason: string;
} | {
    readonly kind: "rejected";
    readonly errorCode: string;
    readonly reason: string;
} | {
    readonly kind: "insufficient_information";
    readonly errorCode: string;
    readonly reason: string;
};
type E2EOutcomeClassification = "passed" | "rejected" | "insufficient_information" | "unexpected_failure";
interface E2ETestCase {
    readonly id: string;
    readonly input: Record<string, unknown>;
    readonly category: "growing" | "worker" | "maintained" | "breeder" | "invalid";
    readonly expectedStatusId?: string;
    readonly expected?: E2EExpectedOutcome;
}
interface E2EResult {
    readonly caseId: string;
    readonly input: Record<string, unknown>;
    readonly result: AnimalStatusResult;
    readonly expected?: E2EExpectedOutcome;
    readonly classification: E2EOutcomeClassification;
    readonly classificationReason: string;
    readonly executedAt: string;
}
interface E2EUnexpectedFailure {
    readonly caseId: string;
    readonly input: Record<string, unknown>;
    readonly expected?: E2EExpectedOutcome;
    readonly actual: AnimalStatusResult;
    readonly reason: string;
}
interface E2ECoverageEntry {
    readonly statusId: string;
    readonly caseIds: string[];
    readonly inputExamples: Record<string, unknown>[];
}
interface E2ERunReport {
    readonly metadata: {
        readonly runId: string;
        readonly timestamp: string;
        readonly species: string;
        readonly totalCases: number;
        readonly durationMs: number;
    };
    readonly results: readonly E2EResult[];
    readonly coverage: readonly E2ECoverageEntry[];
    readonly unreachable: readonly string[];
    readonly unexpectedFailures: readonly E2EUnexpectedFailure[];
    readonly verdict: "pass" | "fail" | "incomplete";
    readonly summary: {
        readonly total: number;
        readonly passed: number;
        readonly failed: number;
        readonly rejected: number;
        readonly insufficientInformation: number;
        readonly uniqueStatuses: number;
        readonly expectedStatuses: number;
        readonly missingStatuses: number;
    };
}
declare const EXPECTED_HORSE_STATUSES: readonly string[];
declare function generateGrowingCases(): E2ETestCase[];
declare function generateWorkerCases(): E2ETestCase[];
declare function generateMaintainedCases(): E2ETestCase[];
declare function generateBreederMaleCases(): E2ETestCase[];
declare function generateBreederFemaleCases(): E2ETestCase[];
declare function generateInvalidCases(): E2ETestCase[];
declare function generateAllCases(): E2ETestCase[];
declare function runE2ESuite(testCases: readonly E2ETestCase[]): E2ERunReport;
export { generateAllCases, generateGrowingCases, generateWorkerCases, generateMaintainedCases, generateBreederMaleCases, generateBreederFemaleCases, generateInvalidCases, runE2ESuite, type E2ETestCase, type E2EResult, type E2ERunReport, type E2EExpectedOutcome, type E2EOutcomeClassification, type E2EUnexpectedFailure, EXPECTED_HORSE_STATUSES, };
//# sourceMappingURL=animal-status-e2e-runner.d.ts.map