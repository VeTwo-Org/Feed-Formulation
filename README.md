# Feed-Formulation

A domain repository in the VeTwo Super Monorepo. Nx orchestrates tasks and the
Root pnpm workspace owns installation.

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

## Scripts (Nx targets)

Domain scripts select projects by the `domain:feed` tag:

- `pnpm build:domain` — generate data, then build all domain packages
- `pnpm dev:domain` — run all domain packages in watch mode
- `pnpm test:domain` — test all domain packages
- `pnpm lint:domain` — lint all domain packages
- `pnpm typecheck:domain` — type-check all domain packages
- `pnpm clean:domain` — remove build artifacts across the domain
- `pnpm verify:domain` — type-check + test + build
- `pnpm ci` — verify + knip + publint + circular

## Static data

- `pnpm data:validate` — validate `data/` sources
- `pnpm data:build` — generate `generated/` species packages
- `pnpm data:check` — verify generated output is in sync
- `pnpm data:clean` — remove generated datasets (keeps workspace stubs)
- `pnpm data:test` — data-system test suite
- `pnpm data:generate` — generate `packages/feed-data-*` from `data/`
- `pnpm data:generate:csv` — CSV tables (`generated/csv/`)
- `pnpm data:generate:postgres` — PostgreSQL scripts (`generated/sql/`)
- `pnpm data:generate:sqlite` — SQLite databases (`generated/sqlite/`)
- `pnpm data:generate:all` — all four targets from one canonical model
- `pnpm data:generate:mock` — run the pipeline on synthetic fixtures
  (isolated under `generated/mock/`, never shipped)

See `data/README.md` for the full data-platform documentation.

## License

MIT

## Security

This project includes dependency vulnerability auditing through Nx targets.

### Commands

- `pnpm security` — Run the full security pipeline
- `pnpm security:ci` — Security pipeline with CI-friendly output
