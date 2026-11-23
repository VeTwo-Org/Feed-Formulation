# Legacy data platform (`scripts/data`, non-generator parts)

Alongside the unified generator, `scripts/data/` hosts the older,
incrementally-built data platform: curation, forensics, audits, and the
retired first-generation build. These scripts operate on `data/` (since
the rename; previously `data-preview/`) and are covered by the same
`pnpm data:test` run.

## Curation and organization

| Script                                              | Purpose                                                                                          |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `cli-organize.ts` (`data:organize`)                 | Organize raw material into the `data/` source model; writes `transformation-map.json` provenance |
| `cli-analyze.ts` (`data:analyze`)                   | Analyze/preview datasets                                                                         |
| `cli-feed-constraints.ts` (`data:feed-constraints`) | Curate feed-constraint tables                                                                    |
| `cli-requirements.ts` (`data:requirements`)         | Requirements audit fixes (poultry `{}` placeholders, record conservation)                        |
| `cli-units*.ts` (`data:units*`)                     | Unit discovery, consolidation, ownership split (`UNITS-OWNERSHIP.md`), cleanup                   |
| `forensics-*.ts`                                    | Forensic scans: duplicates, classification, provenance, planning, reports                        |

Supporting modules (`organize.ts`, `units-*.ts`, `feed-constraints.ts`,
`requirements-audit.ts`, `forensics-*.ts`, `discover.ts`, `validate.ts`,
`schema.ts`, `paths.ts`, `errors.ts`, `duplicateKeys.ts`) implement the
logic; `cli-*.ts` files are thin wrappers wired in the root `package.json`.

## Retired first-generation build

`cli-build.ts` / `cli-clean.ts` / `cli-check.ts` (`data:build`,
`data:clean`, `data:check`) with `generate.ts` / `check.ts` / `sync.ts`
belong to the retired pipeline that read `data/` and wrote
`generated/<species>/`. That layout no longer exists (outputs now live in
`packages/feed-data-*/` and `generated/<csv|sql|sqlite>/`), and running
`data:build` today would fail on schema drift and wipe `generated/csv/`
via `cleanGenerated` — **do not run it**. Its former integration test
(`integration.test.ts`) was repointed at `packages/feed-data-*/` and now
passes. The remaining `*.test.ts` files for these modules test pure logic
against tmp fixtures and stay green.

## Status guidance

- **Active and supported:** the unified generator (`generator/` +
  `cli-generate.ts`, documented in `generator.md`) and everything it
  emits.
- **Maintained as-is:** curation/audit/forensics tooling above; safe to
  run, covered by tests.
- **Retired:** `data:build` / `data:clean` / `data:check` flow and the
  `generated/<species>/` layout. Candidates for future deletion (out of
  scope for the generator work).
