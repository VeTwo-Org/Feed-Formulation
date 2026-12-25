# Formulation Engine — Testing Strategy

## Test inventory

| Test file                                     | Coverage                                                                                                                                                                                                                              | Status  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `contract-types.test.ts`                      | Contract type shapes: valid horse request, required CP/DE fields, raw vs normalized distinction                                                                                                                                       | passing |
| `unit-semantics.test.ts`                      | Unit/basis semantics: DE vs ME distinct, missing not zero, supported units/bases, guard behavior                                                                                                                                      | passing |
| `feed-selection.test.ts`                      | Feed selection: one feed, multiple feeds, duplicate IDs, same display name/different IDs, unknown ID, missing classification, optional display metadata, reordered list                                                               | passing |
| `horse-requirements.test.ts`                  | Horse requirement fixtures: CP/DE/DFI semantics, units/bases                                                                                                                                                                          | passing |
| `errors-guards.test.ts`                       | Error codes, field paths, severity, blocksProgression, guard behavior                                                                                                                                                                 | passing |
| `classification/classifier.test.ts`           | Classification states (known/unknown/missing/conflicting), identity preservation, nutrient descriptors                                                                                                                                | passing |
| `classification/nutrient-mapping.test.ts`     | CP/DE/DM source mapping, units/bases, zero-value handling, missing/invalid values                                                                                                                                                     | passing |
| `classification/integration.test.ts`          | Real-data integration against @vetwo/feed-data-horse (41 feeds)                                                                                                                                                                       | passing |
| `classification/immutability.test.ts`         | Input immutability guarantees                                                                                                                                                                                                         | passing |
| `horse-requirements/adapter-status.test.ts`   | Pre-resolved status/no re-resolution, minimal status object, status passthrough, determinism, frozen results, raw wrapper resolve-once/delegate, status failure, invalid weights, result shapes                                       | passing |
| `horse-requirements/cp-de.test.ts`            | Real CP/DE extraction/source/normalized preservation, missing/ambiguous/non-canonical/incompatible/negative/non-finite/no-source, zero vs missing, other-protein-not-CP, upstream failure, synthetic semantics, pure entry adaptation | passing |
| `horse-requirements/dfi.test.ts`              | Real percent/kg/day extraction, no rounding/clamping (incl. floating-point artifacts), equal/zero bounds, bound validation, upstream failures preserving CP/DE, missing DFI bounds, pure adaptDfi                                     | passing |
| `horse-requirements/pure-helpers.test.ts`     | classifyRequirement, selectRequirement, adaptRequirementEntry, adaptRequirements, validateDfiBounds                                                                                                                                   | passing |
| `horse-requirements/real-integration.test.ts` | 9 statuses x 3 weights against direct upstream outputs (27 cases)                                                                                                                                                                     | passing |
| `horse-requirements/public-api.test.ts`       | Runtime exports, error codes, result shapes, type-level discriminated union/optional snapshot                                                                                                                                         | passing |

Total: 294 tests across 15 files, all passing.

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

Constraint construction, normalization (unit conversion), solver invocation,
and presentation rendering are NOT tested (not implemented yet). The Phase 03
horse requirements/DFI adapter, its pure helpers, and real-data integration are
tested, including missing/ambiguous/incompatible/no-zero behavior and result
states. Tests for Phase 04 will be added as request assembly/constraint handoff
lands.
