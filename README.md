# Feed-Formulation

A domain repository in the VeTwo Super Monorepo. pnpm-native workspace scripts
orchestrate tasks and the Root pnpm workspace owns installation.

## Structure

```
packages/   workspace packages and libraries
apps/       runnable applications and shared tests
```

## Getting started

Run installation from the Super Monorepo Root, not from this directory:

```bash
# from the Root
pnpm install
```

Then build the domain from this directory:

```bash
pnpm build:domain
```

## Scripts

Domain scripts run the matching package script across every workspace package
that defines it (pnpm-native `run -r`):

- `pnpm build:domain` — generate data, then build all domain packages
- `pnpm dev:domain` — run all domain packages in watch mode
- `pnpm test:domain` — test all domain packages
- `pnpm lint:domain` — lint all domain packages
- `pnpm typecheck:domain` — type-check all domain packages
- `pnpm clean:domain` — remove build artifacts across the domain
- `pnpm verify:domain` — lint + type-check + test + build
- `pnpm check` — type-check + test
- `pnpm ci` — verify + circular dependency check

## Static data

- `pnpm data:validate` — validate `data/` sources
- `pnpm data:check` — verify the seven generated `packages/feed-data-*`
  packages are in sync with `data/` (missing, changed, and extra files)
- `pnpm data:test` — data-system test suite
- `pnpm data:generate` — generate `packages/feed-data-*` from `data/`
- `pnpm data:build` — retired first-generation build (writes the legacy
  `generated/<species>/` layout; use `pnpm data:generate`)
- `pnpm data:clean` — retired first-generation cleanup (keeps workspace stubs)
- `pnpm data:generate:csv` — CSV tables (`generated/csv/`)
- `pnpm data:generate:postgres` — PostgreSQL scripts (`generated/sql/`)
- `pnpm data:generate:sqlite` — SQLite databases (`generated/sqlite/`)
- `pnpm data:generate:all` — all four targets from one canonical model
- `pnpm data:generate:mock` — run the pipeline on synthetic fixtures
  (isolated under `generated/mock/`, never shipped)

See `data/README.md` for the full data-platform documentation.

## License

MIT
