# Nutrient Requirements — E2E Test Runner

## Overview

The Nutrient Requirements E2E Test Runner (`packages/core/scripts/nutrient-requirements-e2e-runner.ts`) systematically generates input scenarios across all seven species, executes them through the real production `resolveNutrientRequirements()` workflow, classifies each result against an explicit expected outcome, and reports coverage and a pass/fail verdict via a TUI-style console summary and JSON export.

Complementary automated coverage lives in `packages/core/test/nutrient-requirements-e2e-runner.test.ts` (53 tests) for scenario generation, classification, audits, and report structure. The runner itself is a real end-to-end test — it invokes the actual production workflow (Animal Status Resolver → Nutrient Requirements Resolver), not mocks of the workflow. Non-horse species use per-species mock status resolvers (registered by the runner) because only Horse ships a built-in resolver; the requirements providers are built from the canonical generated data.

## Architecture

```
Scenario Generator → E2E Execution Engine → Classification → Console Summary / JSON Export
```

### Scenario Generation

Scenarios are generated per species from the canonical generated data (`packages/feed-data-<species>/requirements.json`) and canonical units (`data/<species>/<species>-unit.json`). For each species the runner discovers weights, statuses, nutrients, and units, then emits scenarios:

| Category               | Description                                                               |
| ---------------------- | ------------------------------------------------------------------------- |
| `success`              | Valid input resolving to a complete result with matching status/nutrients |
| `weight_not_found`     | Valid input with a weight absent from the data → `WEIGHT_NOT_FOUND`       |
| `weight_boundary`      | Zero / negative / NaN / Infinity weights → rejected at animal status      |
| `invalid_input`        | Missing required parameters (e.g. horse `ageInMonths`) → rejected         |
| `unregistered_species` | `camel` → rejected with `UNREGISTERED_SPECIES`                            |

Non-horse success scenarios carry the record's `statusId` in the input so a generic per-species mock resolver returns the same status the per-record requirements provider holds. Horse uses the real resolver; its success scenarios use a fixed adult input (age 36, maintained, average) which resolves to `adult_average`, so only `adult_average` records are used for horse success (other statuses are covered by the resolver's own unit tests).

### Mock Resolvers

The runner registers a generic mock resolver per non-horse species on first use. It accepts an optional `statusId` in the input, falls back to the species' first status, and declares every status as a valid definition — so a single resolver serves all per-record scenarios. Horse uses the built-in resolver registered by the public Animal Status API.

### Explicit Expected Outcomes

Each scenario declares an expectation (`stage` + optional `statusId`/`weightKg`/`nutrients`, or a rejection `code`). Classification outcomes:

| Classification            | Meaning                                                       |
| ------------------------- | ------------------------------------------------------------- |
| `PASS`                    | Matched the expectation (success or correct rejection)        |
| `EXPECTED_REJECTION`      | Correctly rejected with the expected code                     |
| `EXPECTED_MISSING_RECORD` | Correctly reported a missing record                           |
| `UNEXPECTED_FAILURE`      | Errored or rejected when success/other rejection was expected |
| `UNEXPECTED_SUCCESS`      | Succeeded when a rejection was expected                       |
| `DATA_MISMATCH`           | Values/status mismatched the expectation                      |
| `UNIT_MISMATCH`           | Nutrient unit mismatched the expectation                      |
| `IDENTITY_MISMATCH`       | Nutrient identity mismatched the expectation                  |
| `WORKFLOW_FAILURE`        | Pipeline/orchestration failure                                |
| `NOT_EXECUTED`            | Scenario not executed                                         |

### Coverage Audits

- `auditUnitCoverage()` — every unit used by any species, with parse result, dimension validity, target compatibility, and the species that use it.
- `auditIdentityCoverage()` — every nutrient key across species, whether it maps to a `NutrientKey`, its resolved identity, mapping method, and whether a mapping is required (flags legacy keys like `ne_l`/`vit_a`/`vit_d` that need mapping to `nel`/`vitA`/`vitD`).

### Verdict

The run verdict is derived from the full result set:

- `PASS` — zero unexpected failures, unexpected successes, data/unit/identity mismatches, or workflow failures.
- `FAIL` — any unexpected failure or mismatch of the above.

Expected rejections and missing records do not fail the verdict when they match the declared expectation.

## CLI Commands

```
# Run the full suite and write a JSON report
pnpm --filter @vetwo/feed-core exec tsx scripts/nutrient-requirements-e2e-runner.ts --output reports/nutrient-requirements-e2e.json

# Smoke subset (one success per species + key failure scenarios)
pnpm --filter @vetwo/feed-core exec tsx scripts/nutrient-requirements-e2e-runner.ts --smoke

# Filter by species / category
pnpm --filter @vetwo/feed-core exec tsx scripts/nutrient-requirements-e2e-runner.ts --species horse,dairy --category success

# JSON to stdout
pnpm --filter @vetwo/feed-core exec tsx scripts/nutrient-requirements-e2e-runner.ts --json

# Help
pnpm --filter @vetwo/feed-core exec tsx scripts/nutrient-requirements-e2e-runner.ts --help
```

Options: `--species <list>`, `--category <list>`, `--smoke`, `--json`, `--output <path>`, `--help`.

## Report JSON

The exported report contains `metadata` (run id, timestamps, options), `summary` (totals, per-classification counts, verdict), `speciesCoverage` (per-species counts, statuses/weights/nutrients inspected), `unitCoverage`, `identityCoverage`, and `scenarios` (id, species, category, input, output, classification, reason, mismatches).

## Test Suite

`packages/core/test/nutrient-requirements-e2e-runner.test.ts` (53 tests) covers: scenario generation (all species, unique IDs, expectations, boundaries), classification (success, animal-status failures, nutrient-requirement failures, data mismatches), discovery (weights/statuses/nutrients/units), unit and identity audits, provider building (including weightless Rabbit), report generation (structure, verdicts), and the CLI-adjacent helpers. The full core suite (577 tests) includes these.

## Known Limitations

- Non-horse status resolution uses mock resolvers (only Horse ships a built-in resolver); the runner validates the requirements workflow and data mapping, not real species-specific status logic for non-horse species.
- Horse success scenarios cover the `adult_average` status per weight (the fixed adult input); other horse statuses are covered by the resolver unit tests.
- Canonical unit strings are normalized to engine-valid forms (`Kg`→`kg`, `UI`→`IU`, `% Body Weight`→`%`) for custom providers; the authoritative source remains the generated per-day units used by the default provider.
