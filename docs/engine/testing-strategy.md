# Formulation Engine — Testing Strategy

## Test inventory

| Test file                                          | Coverage                                                                                                                                                                                                                                               | Status  |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `contract-types.test.ts`                           | Contract type shapes: valid horse request, required CP/DE fields, raw vs normalized distinction                                                                                                                                                        | passing |
| `unit-semantics.test.ts`                           | Unit/basis semantics: DE vs ME distinct, missing not zero, supported units/bases, guard behavior                                                                                                                                                       | passing |
| `feed-selection.test.ts`                           | Feed selection: one feed, multiple feeds, duplicate IDs, same display name/different IDs, unknown ID, missing classification, optional display metadata, reordered list                                                                                | passing |
| `horse-requirements.test.ts`                       | Horse requirement fixtures: CP/DE/DFI semantics, units/bases                                                                                                                                                                                           | passing |
| `errors-guards.test.ts`                            | Error codes, field paths, severity, blocksProgression, guard behavior                                                                                                                                                                                  | passing |
| `classification/classifier.test.ts`                | Classification states (known/unknown/missing/conflicting), identity preservation, nutrient descriptors                                                                                                                                                 | passing |
| `classification/nutrient-mapping.test.ts`          | CP/DE/DM source mapping, units/bases, zero-value handling, missing/invalid values                                                                                                                                                                      | passing |
| `classification/integration.test.ts`               | Real-data integration against @vetwo/feed-data-horse (41 feeds)                                                                                                                                                                                        | passing |
| `classification/immutability.test.ts`              | Input immutability guarantees                                                                                                                                                                                                                          | passing |
| `horse-requirements/adapter-status.test.ts`        | Pre-resolved status/no re-resolution, minimal status object, status passthrough, determinism, frozen results, raw wrapper resolve-once/delegate, status failure, invalid weights, result shapes                                                        | passing |
| `horse-requirements/cp-de.test.ts`                 | Real CP/DE extraction/source/normalized preservation, missing/ambiguous/non-canonical/incompatible/negative/non-finite/no-source, zero vs missing, other-protein-not-CP, upstream failure, synthetic semantics, pure entry adaptation                  | passing |
| `horse-requirements/dfi.test.ts`                   | Real percent/kg/day extraction, no rounding/clamping (incl. floating-point artifacts), equal/zero bounds, bound validation, upstream failures preserving CP/DE, missing DFI bounds, pure adaptDfi                                                      | passing |
| `horse-requirements/pure-helpers.test.ts`          | classifyRequirement, selectRequirement, adaptRequirementEntry, adaptRequirements, validateDfiBounds                                                                                                                                                    | passing |
| `horse-requirements/real-integration.test.ts`      | 9 statuses x 3 weights against direct upstream outputs (27 cases)                                                                                                                                                                                      | passing |
| `horse-requirements/public-api.test.ts`            | Runtime exports, error codes, result shapes, type-level discriminated union/optional snapshot                                                                                                                                                          | passing |
| `request-assembly/request-assembly.test.ts`        | Happy path, request shape/order/settings, completeness, no hidden enrichment, scoped identity, settings metadata                                                                                                                                       | passing |
| `request-assembly/request-identity.test.ts`        | Caller id/schema/correlation, invalid ids/schema, duplicate/conflicting/shared identities, scoped identity behavior                                                                                                                                    | passing |
| `request-assembly/request-immutability.test.ts`    | No input mutation/freeze, frozen request, cycle safety, reassembly determinism, non-aliasing                                                                                                                                                           | passing |
| `request-assembly/request-semantics.test.ts`       | Order preservation, repeated selection, same name/different ids, same id across namespaces, no zero-fill/defaults, no hidden enrichment                                                                                                                | passing |
| `request-assembly/request-diagnostics.test.ts`     | Fatal vs partial/unresolved diagnostics, all-collected-diagnostics behavior, completeness rules                                                                                                                                                        | passing |
| `request-assembly/request-integration.test.ts`     | Real 9 statuses x 3 weights matrix, partial/conflicting real cases, 500 kg adult_average + alfalfa/oats assembled example                                                                                                                              | passing |
| `request-assembly/request-public-api.test.ts`      | Runtime exports, type narrowing, readonly collections, no solver keys, scoped identity, settings, no hidden defaults/no upstream or legacy imports                                                                                                     | passing |
| `validation/validation-api.test.ts`                | Phase 05: API/result shapes, validator version, metadata, `ok`/partial semantics, original request reference                                                                                                                                           | passing |
| `validation/validation-diagnostics.test.ts`        | Phase 05: dedupe/escalation/order, blocking sets, warnings, `stoppedEarly`/`stoppedAtCode`, merging upstream diagnostics                                                                                                                               | passing |
| `validation/validation-feeds.test.ts`              | Phase 05: feed descriptors, CP/DE/DM, explicit zeros, missing/invalid/ambiguous, DM policy, feed identity/order                                                                                                                                        | passing |
| `validation/validation-horse.test.ts`              | Phase 05: horse reference/snapshot/observations, status/weight, incomplete snapshots, requirement/observation consistency                                                                                                                              | passing |
| `validation/validation-real.test.ts`               | Phase 05: real 500 kg and 9 statuses × 3 weights, upstream failures, concentration-unit DE blocking, partial never ready                                                                                                                               | passing |
| `validation/validation-request.test.ts`            | Phase 05: request identity/structure/counts/settings, explicit-only settings, objective-policy metadata, completeness rules                                                                                                                            | passing |
| `validation/validation-units.test.ts`              | Phase 05: expected source units/bases, `@vetwo/units` and `@vetwo/nutrition-units` registries, invalid/incompatible/missing units, no parallel registry                                                                                                | passing |
| `normalization/normalization-api.test.ts`          | Phase 06: API/result shapes, normalizer version, metadata fields, success/failure discriminants, `stoppedEarly`                                                                                                                                        | passing |
| `normalization/normalization-as-fed.test.ts`       | Phase 06: CP `%` → `g/kg`, DE conversion, DFI bounds, explicit zeros, precision, traceability, no rounding/clamping                                                                                                                                    | passing |
| `normalization/normalization-basis.test.ts`        | Phase 06: explicit `kgDMPerDay` rejection, omitted-basis warning, DM request basis, DM-basis feed nutrient rejection, requirement units/semantics                                                                                                      | passing |
| `normalization/normalization-diagnostics.test.ts`  | Phase 06: new/reused codes, warnings/blocking partitioning, atomic failure, metadata counts, `stoppedAtCode`                                                                                                                                           | passing |
| `normalization/normalization-feeds.test.ts`        | Phase 06: feed identity/order/duplicates/missing/invalid/non-finite, CP/DE conversion, traceability, one pair per feed                                                                                                                                 | passing |
| `normalization/normalization-immutability.test.ts` | Phase 06: no input mutation/freeze, deep freeze, determinism, non-aliasing, repeated selections                                                                                                                                                        | passing |
| `normalization/normalization-public-api.test.ts`   | Phase 06: exports/type narrowing, readonly collections, no solver/objective keys, no hidden defaults                                                                                                                                                   | passing |
| `normalization/normalization-real.test.ts`         | Phase 06: real 500 kg and 9×3 matrices, 12%-DM alfalfa, explicit basis rejection, partial never ready                                                                                                                                                  | passing |
| `coefficients/coefficients.test.ts`                | Phase 07: canonical coefficients, 12%-DM integration, multi-feed identities/totals, explicit zeros, precision, empty/duplicate IDs, non-finite values, basis conflicts, missing traceability, purity, determinism, provenance, metadata                | passing |
| `decisionVariables/decisionVariables.test.ts`      | Phase 08: single/multiple feeds, stable IDs, reordered inputs, duplicate display names, no DFI bound copying, basis/coefficient failures, empty/duplicate IDs, mathematical association, purity, determinism, no solver metadata                       | passing |
| `dfiConstraint/dfiConstraint.test.ts`              | Phase 09: aggregate constraint, term/variable references, equal/zero bounds, reversed/non-finite bounds, wrong units/bases, duplicates/missing IDs, DFI lower > upper, mathematical evaluation, purity, determinism, no solver metadata                | passing |
| `resultReconstruction/*.test.ts`                   | Phase 14: fingerprint/identity, required policy, mapping/order/duplicates, as-fed/DM and explicit missing DM, feasibility/cost objectives, independent verification, corrupted/incomplete results, immutability, real 500 kg and synthetic DM fixtures | passing |
| `presentation/presentation.test.ts`                | Phase 15: accepted/multi/zero rows, raw/display and locale/rounding, missing DM/cost, feasibility vs least-cost, objective omission, determinism/immutability, derived/model-backed constraint review, failure classes without tables, invalid input   | passing |
| `presentation/presentation-consumers.test.ts`      | Phase 15: shared plain-text/HTML consumption, identical model output, failure table-free adapters                                                                                                                                                      | passing |

Total: 845 tests across 67 files, all passing.

## Fixture categories

- **Deterministic synthetic fixtures** — hand-crafted values with known expected
  outcomes (no randomness, no fabricated science).
- **Provenance-traceable fixtures** — values tagged with source/dataset for
  traceability.
- **Edge cases** — empty lists, duplicates, unknown ids, missing classifications,
  optional display metadata, reordered lists, missing analysis, same display
  name/different ids.

## Future examples

When examples are needed for documentation, they must be:

- Explicitly labeled as synthetic.
- Traceable to verified inputs/data sources.
- Never fabricated scientific values.

## Test conventions

- vitest (`vitest.config.ts`: includes `test/**/*.test.ts`, `calc/**/*.test.ts`).
- Deterministic output; no ImageMagick in formulation tests.
- Prettier-formatted; typecheck via `tsc -p tsconfig.test.json --noEmit`.

## Coverage gap

Solver invocation and LP/objective model construction are covered by Phase 13/14
fake/real-backend and reconstruction tests; Phase 15 covers the shared presentation
model and lightweight consumer adapters, not full CLI/web/PDF rendering or Phase
16 end-to-end scenarios. Tested phases include Phase 03 horse requirements/DFI, Phase 04
request assembly, Phase 05 validation (91 tests), Phase 06 as-fed normalization
(76 tests), Phase 07 coefficients (14 tests), Phase 08 decision variables
(15 tests), Phase 09 DFI constraint (21 tests), Phase 10 CP/DE nutrient
constraints (81 tests), Phase 11 structural model assembly (41 tests), Phase 12
pre-solve validation (23 tests), Phase 13 solver adapter (41 tests), Phase 14
reconstruction/verification (34 tests), and Phase 15 presentation (17 tests).
The full formulation suite is 846/846 across 67 files. The full core suite has
the same pre-existing legacy missing-module failures; it was not run to a clean
full-suite summary in this increment. The full package build remains blocked by
pre-existing missing legacy modules (unrelated to Phase 15).
