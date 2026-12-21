# Animal Status — E2E Test Runner

## Overview

The Exhaustive E2E Test Runner (`packages/core/scripts/animal-status-e2e-runner.ts`) systematically generates input parameter combinations, calls the production `resolveAnimalStatus()` function, evaluates each result against an explicit expected outcome, and reports coverage through a TUI interface and JSON export.

The runner is a real end-to-end test — it invokes the actual production resolver, not mocks or re-implementations. Success requires both expected-outcome conformance and complete status coverage; reaching all status identifiers alone is not sufficient for a pass verdict.

## Architecture

```
Parameter Generator → E2E Execution Engine → TUI Report / JSON Export
```

### Parameter Generator

Generates deterministic input combinations for each production pathway. Every generated case declares an explicit `expected` outcome (`success`, `rejected`, or `insufficient_information`) with a target status/error code and a justification reason:

| Pathway                     | Parameters Varied                                                                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Growing (4 ≤ age ≤ 24)      | age, season, weight, workIntensity (ages 13–23); ages 0–3 are generated and expected to be rejected as below the 4-month formulation minimum |
| Adult Worker (age > 24)     | age, workIntensity, season, weight                                                                                                           |
| Adult Maintained (age > 24) | age, maintenanceLevel, season, weight                                                                                                        |
| Adult Breeder Male          | age, isBreeding, season, weight                                                                                                              |
| Adult Breeder Female        | age, pregnancyMonth (1–11) or lactationMonth (1–6), season, weight                                                                           |
| Invalid inputs              | Missing fields, invalid types, contradictory combinations, unregistered species                                                              |

### Explicit Expected Outcomes

Each generated case carries an `expected` declaration:

| Expected kind              | Meaning                                                                    | Matched actual result                            |
| -------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------ |
| `success`                  | Valid, complete input must resolve to the declared `statusId`              | `success: true` with matching `statusId`         |
| `rejected`                 | Invalid, unsupported, or ineligible input must fail with the declared code | `success: false` with matching `code`            |
| `insufficient_information` | Valid input missing a required species-specific parameter must not guess   | `success: false` with `INSUFFICIENT_INFORMATION` |

The runner preserves four outcome categories:

- `passed` — successful resolution matched the expected status.
- `rejected` — expected rejection matched the expected error code.
- `insufficient_information` — expected `INSUFFICIENT_INFORMATION` matched.
- `unexpected_failure` — actual result did not match the declared expectation, or an undeclared result could not be safely inferred.

For legacy manually constructed cases that omit `expected`, the runner only infers successful resolutions, `INSUFFICIENT_INFORMATION`, and known validation rejection codes (`INVALID_PARAMETERS`, `MISSING_REQUIRED_PARAMETER`, `INVALID_STATUS_RESULT`, `AGE_BELOW_FORMULATION_MINIMUM`). `UNREGISTERED_SPECIES` is deliberately **not** inferred as an expected rejection; callers must declare that expectation explicitly.

### E2E Execution Engine

For each generated test case:

1. Calls `resolveAnimalStatus(input)` — the real production function
2. Captures the original input parameters
3. Captures the returned `AnimalStatusResult` (success or error)
4. Evaluates the actual result against the declared expectation and assigns a classification and reason
5. Stores the execution result with timestamp

### TUI Reporting

Displays:

- **Execution Summary** — total cases, passed, rejected, insufficient information, unexpected failures, unique statuses, expected vs. missing, and the verification verdict
- **Horse Status Coverage** — all 37 expected statuses with reachability, case IDs, and example inputs
- **Unreachable Status Report** — statuses that no valid input combination could produce, with diagnostic information
- **Unexpected Failure Details** — case ID, input, expected outcome, actual result, and failure reason for each unexpected failure
- **Detailed Execution Table** — case classification, input parameters, actual result, and error message where applicable

The runner derives a verdict:

- `pass` — zero unexpected failures and all expected statuses are reachable.
- `fail` — one or more unexpected failures were detected, even if all statuses are reachable.
- `incomplete` — no unexpected failures, but one or more expected statuses are unreachable.

The CLI exits with a non-zero status for `fail` or `incomplete`.

### JSON Export

Complete execution report exported as JSON with:

- Run metadata (run ID, timestamp, species, duration)
- All generated cases and execution results, including `expected`, `classification`, and `classificationReason`
- Coverage map (status → case IDs → input examples)
- Unreachable statuses
- `unexpectedFailures` with input, expected, actual, and reason details
- `verdict`
- Summary statistics (total, passed, rejected, insufficientInformation, failed, unique/expected/missing statuses)

## CLI Commands

```bash
# Run full E2E suite for horse with coverage report
pnpm cli:animal-status-e2e --coverage

# Run with JSON export
pnpm cli:animal-status-e2e --json --output reports/e2e-horse.json

# Summary-only run with JSON export
pnpm cli:animal-status-e2e --summary-only --json --output reports/e2e-horse.json

# Limit number of cases (for quick smoke test)
pnpm cli:animal-status-e2e --limit 100

# Show help
pnpm cli:animal-status-e2e --help
```

## Input Parameter Model

The runner uses the extended input model beyond the original six-field contract. All parameters are passed through to the production resolver:

**Common parameters:**

- `species` — species identifier (e.g. `"horse"`)
- `season` — `"summer"` or `"winter"`
- `weightKg` — weight in kilograms (finite, > 0)
- `ageInMonths` — age in months (finite, >= 0)

**Pathway-specific parameters:**

| Pathway                | Required Additional Parameters                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| Growing (13–18 months) | `workIntensity` optional (`"light"` or `"moderate"`); absent resolves to `growing_18m`                  |
| Growing (19–23 months) | `workIntensity`: `"light"` \| `"moderate"` \| `"heavy"` \| `"very_heavy"`                               |
| Adult Worker           | `productionCategory`: `"worker"`, `workIntensity`                                                       |
| Adult Maintained       | `productionCategory`: `"maintained"`, `maintenanceLevel`: `"minimum"` \| `"average"` \| `"high"`        |
| Adult Breeder (Male)   | `productionCategory`: `"breeder"`, `sex`: `"male"`, `isBreeding`: boolean                               |
| Adult Breeder (Female) | `productionCategory`: `"breeder"`, `sex`: `"female"`, `pregnancyMonth` (1–11) or `lactationMonth` (1–6) |

## Expected Results

### Horse Status Coverage

All 37 authoritative horse status identifiers are reachable through the E2E generator:

| Status                        | Reachable | Required Parameters                                                    |
| ----------------------------- | --------- | ---------------------------------------------------------------------- |
| `growing_4m`                  | Yes       | age exactly 4 (ages < 4 rejected with `AGE_BELOW_FORMULATION_MINIMUM`) |
| `growing_6m`                  | Yes       | age 5–6                                                                |
| `growing_12m`                 | Yes       | age 7–12                                                               |
| `growing_18m`                 | Yes       | age 13–18, no `workIntensity`                                          |
| `growing_18m_light`           | Yes       | age 13–18, workIntensity=light                                         |
| `growing_18m_moderate`        | Yes       | age 13–18, workIntensity=moderate                                      |
| `growing_24m`                 | Yes       | age exactly 24                                                         |
| `growing_24m_light`           | Yes       | age 19–23, workIntensity=light                                         |
| `growing_24m_moderate`        | Yes       | age 19–23, workIntensity=moderate                                      |
| `growing_24m_heavy`           | Yes       | age 19–23, workIntensity=heavy                                         |
| `growing_24m_very_heavy`      | Yes       | age 19–23, workIntensity=very_heavy                                    |
| `working_light`               | Yes       | productionCategory=worker, workIntensity=light                         |
| `working_moderate`            | Yes       | productionCategory=worker, workIntensity=moderate                      |
| `working_heavy`               | Yes       | productionCategory=worker, workIntensity=heavy                         |
| `working_very_heavy`          | Yes       | productionCategory=worker, workIntensity=very_heavy                    |
| `adult_minimum`               | Yes       | productionCategory=maintained, maintenanceLevel=minimum                |
| `adult_average`               | Yes       | productionCategory=maintained, maintenanceLevel=average                |
| `adult_high`                  | Yes       | productionCategory=maintained, maintenanceLevel=high                   |
| `stallions_breeding`          | Yes       | productionCategory=breeder, sex=male, isBreeding=true                  |
| `stallions_nonbreeding`       | Yes       | productionCategory=breeder, sex=male, isBreeding=false                 |
| `pregnant_1m`–`pregnant_11m`  | Yes       | productionCategory=breeder, sex=female, pregnancyMonth                 |
| `lactating_1m`–`lactating_6m` | Yes       | productionCategory=breeder, sex=female, lactationMonth                 |

**Unreachable Statuses:** None. **Coverage: 37 / 37 reachable, 0 unreachable.**

### Full 1,683-Case Run Summary

| Metric                    | Count |
| ------------------------- | ----- |
| Total cases               | 1683  |
| Passed (success expected) | 1632  |
| Rejected (expected)       | 46    |
| Insufficient information  | 5     |
| Unexpected failures       | 0     |
| Unique statuses           | 37    |
| Expected statuses         | 37    |
| Missing statuses          | 0     |
| Verdict                   | pass  |

Generated inputs with `0 <= ageInMonths < 4` are expected to be rejected
with `AGE_BELOW_FORMULATION_MINIMUM` and counted under `rejected`; they never
produce a status. Exactly 4 months is accepted and ages above 4 continue
through normal resolution.

The five `INSUFFICIENT_INFORMATION` cases are adult horses whose valid inputs
omit a required species-specific parameter (`productionCategory`,
`workIntensity`, `maintenanceLevel`, `isBreeding`, or a reproductive month).
They are classified separately from invalid-input rejections; see
`docs/workflows/animal-status-e2e-and-registration-report.md` for the exact
case details.

## Test Results

- **394 total tests passing** across 7 test files (`@vetwo/feed-core`)
- **Animal Status suite: 211 tests** — `animal-status.test.ts` (110), `animal-status-input-contract.test.ts` (54), `animal-status-e2e-runner.test.ts` (47)
- **47 E2E runner tests** covering generator determinism, valid/invalid combination generation, explicit expected-outcome declarations, classification boundaries, minimum-age rejection reporting, coverage calculation, unexpected-failure diagnostics, verdict behavior, and full integration
- **Scoped TypeScript check: clean**
- **Scoped production bundle and declaration generation: clean**
- **E2E runner: 1,683 cases, verdict PASS, 0 unexpected failures**
- **Prettier formatting: clean**
- **`git diff --check`: clean**

## Known Limitations

1. Only `horse` is a registered species. Other species (cattle, sheep, goat, rabbit, poultry) return `UNREGISTERED_SPECIES`.
2. Animals younger than 4 months are intentionally rejected for all registered species with `AGE_BELOW_FORMULATION_MINIMUM`; no status is produced.
