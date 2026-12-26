# Formulation Engine — Testing Strategy

## Test inventory

| Test file                                       | Coverage                                                                                                                                                                                                                              | Status  |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `contract-types.test.ts`                        | Contract type shapes: valid horse request, required CP/DE fields, raw vs normalized distinction                                                                                                                                       | passing |
| `unit-semantics.test.ts`                        | Unit/basis semantics: DE vs ME distinct, missing not zero, supported units/bases, guard behavior                                                                                                                                      | passing |
| `feed-selection.test.ts`                        | Feed selection: one feed, multiple feeds, duplicate IDs, same display name/different IDs, unknown ID, missing classification, optional display metadata, reordered list                                                               | passing |
| `horse-requirements.test.ts`                    | Horse requirement fixtures: CP/DE/DFI semantics, units/bases                                                                                                                                                                          | passing |
| `errors-guards.test.ts`                         | Error codes, field paths, severity, blocksProgression, guard behavior                                                                                                                                                                 | passing |
| `classification/classifier.test.ts`             | Classification states (known/unknown/missing/conflicting), identity preservation, nutrient descriptors                                                                                                                                | passing |
| `classification/nutrient-mapping.test.ts`       | CP/DE/DM source mapping, units/bases, zero-value handling, missing/invalid values                                                                                                                                                     | passing |
| `classification/integration.test.ts`            | Real-data integration against @vetwo/feed-data-horse (41 feeds)                                                                                                                                                                       | passing |
| `classification/immutability.test.ts`           | Input immutability guarantees                                                                                                                                                                                                         | passing |
| `horse-requirements/adapter-status.test.ts`     | Pre-resolved status/no re-resolution, minimal status object, status passthrough, determinism, frozen results, raw wrapper resolve-once/delegate, status failure, invalid weights, result shapes                                       | passing |
| `horse-requirements/cp-de.test.ts`              | Real CP/DE extraction/source/normalized preservation, missing/ambiguous/non-canonical/incompatible/negative/non-finite/no-source, zero vs missing, other-protein-not-CP, upstream failure, synthetic semantics, pure entry adaptation | passing |
| `horse-requirements/dfi.test.ts`                | Real percent/kg/day extraction, no rounding/clamping (incl. floating-point artifacts), equal/zero bounds, bound validation, upstream failures preserving CP/DE, missing DFI bounds, pure adaptDfi                                     | passing |
| `horse-requirements/pure-helpers.test.ts`       | classifyRequirement, selectRequirement, adaptRequirementEntry, adaptRequirements, validateDfiBounds                                                                                                                                   | passing |
| `horse-requirements/real-integration.test.ts`   | 9 statuses x 3 weights against direct upstream outputs (27 cases)                                                                                                                                                                     | passing |
| `horse-requirements/public-api.test.ts`         | Runtime exports, error codes, result shapes, type-level discriminated union/optional snapshot                                                                                                                                         | passing |
| `request-assembly/request-assembly.test.ts`     | Happy path, request shape/order/settings, completeness, no hidden enrichment, scoped identity, settings metadata                                                                                                                      | passing |
| `request-assembly/request-identity.test.ts`     | Caller id/schema/correlation, invalid ids/schema, duplicate/conflicting/shared identities, scoped identity behavior                                                                                                                   | passing |
| `request-assembly/request-immutability.test.ts` | No input mutation/freeze, frozen request, cycle safety, reassembly determinism, non-aliasing                                                                                                                                          | passing |
| `request-assembly/request-semantics.test.ts`    | Order preservation, repeated selection, same name/different ids, same id across namespaces, no zero-fill/defaults, no hidden enrichment                                                                                               | passing |
| `request-assembly/request-diagnostics.test.ts`  | Fatal vs partial/unresolved diagnostics, all-collected-diagnostics behavior, completeness rules                                                                                                                                       | passing |
| `request-assembly/request-integration.test.ts`  | Real 9 statuses x 3 weights matrix, partial/conflicting real cases, 500 kg adult_average + alfalfa/oats assembled example                                                                                                             | passing |
| `request-assembly/request-public-api.test.ts`   | Runtime exports, type narrowing, readonly collections, no solver keys, scoped identity, settings, no hidden defaults/no upstream or legacy imports                                                                                    | passing |

Total: 392 tests across 22 files, all passing.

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

Solver invocation, LP/objective model construction, and presentation rendering are
NOT tested (not implemented in this engine). Phase 03 horse requirements/DFI, Phase
04 request assembly, Phase 05 validation, Phase 06 as-fed normalization, and Phase
10 CP/DE nutrient constraints are tested. Phase 10 adds 81 tests across 7 files in
`test/formulation/nutrientConstraints/` (real 500 kg pipeline, synthetic math,
requirement semantics, identity/mapping, units/bases, numeric/immutability, public
API/boundaries, integration). The full formulation suite is 690/690 across 47 files.
The Phase 05/06 test suites cover validation and as-fed conversion/basis behavior,
including missing/ambiguous/conflicting inputs, immutable outputs, and real-data
matrices.
