# Formulation Engine — Testing Strategy

## Test inventory

| Test file | Coverage | Status |
|---|---|---|
| `contract-types.test.ts` | Contract type shapes: valid horse request, required CP/DE fields, raw vs normalized distinction | passing |
| `unit-semantics.test.ts` | Unit/basis semantics: DE vs ME distinct, missing not zero, supported units/bases, guard behavior | passing |
| `feed-selection.test.ts` | Feed selection: one feed, multiple feeds, duplicate IDs, same display name/different IDs, unknown ID, missing classification, optional display metadata, reordered list | passing |
| `horse-requirements.test.ts` | Horse requirement fixtures: CP/DE/DFI semantics, units/bases | passing |
| `errors-guards.test.ts` | Error codes, field paths, severity, blocksProgression, guard behavior | passing |
| `classification/classifier.test.ts` | Classification states (known/unknown/missing/conflicting), identity preservation, nutrient descriptors | passing |
| `classification/nutrient-mapping.test.ts` | CP/DE/DM source mapping, units/bases, zero-value handling, missing/invalid values | passing |
| `classification/integration.test.ts` | Real-data integration against @vetwo/feed-data-horse (41 feeds) | passing |
| `classification/immutability.test.ts` | Input immutability guarantees | passing |

Total: 179 tests across 9 files, all passing.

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
and presentation rendering are NOT tested in Phase 01 (not implemented yet).
Tests will be added in Phase 02+ as those features land.
