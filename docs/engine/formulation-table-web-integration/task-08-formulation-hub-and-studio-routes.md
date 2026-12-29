# Formulation Hub & Species Studios (2026-12-29)

**Status:** COMPLETE (routing refactor + verification; no engine, data, or scientific changes).

## Objective

Replace the per-species formulation start pages with one formulation entry point and one canonical per-species studio route:

- `/formulation` — species chooser listing all 8 species and linking to each studio.
- `/formulation/<Species>/studio` — canonical per-species formulation studio (for example `/formulation/Horse/studio`, `/formulation/Poultry-Layer/studio`).
- The dynamic route resolves species case-insensitively and falls back to `notFound()` for unknown species.
- Horse remains the only engine-backed species (feasibility-only). All other species remain demo/no-feed-data workspaces with no fabricated values.

## Route changes

- Added `app/formulation/page.tsx` → `components/FormulationStartPage.tsx`.
- Added `app/formulation/[species]/studio/page.tsx` with `generateStaticParams` for all 8 species.
- Added `components/FormulationStudioPage.tsx` and `components/formulation-studio-layout.tsx`.
- Removed old per-species formulation route directories under `app/{Horse,Dairy,Beef,Sheep,Goat,Rabbit,Poultry-Layer,Poultry-Broiler}/formulation/`.
- Removed obsolete `components/SpeciesFormulationPage.tsx` and `components/SpeciesFormulationStartPage.tsx`.
- Added permanent redirects in `next.config.ts`:
  - `/<Species>/formulation` → `/formulation/<Species>/studio`
  - `/<Species>/formulation/start` → `/formulation/<Species>/studio`
  - `/formulation/:species` → `/formulation/:species/studio`
- Folded the former per-species feed parameters table into the studio as a collapsible `<details>` "Feed parameters reference" section; `FormulationTable` now accepts an optional `className` and no longer hardcodes `mt-10`.
- Updated header, nav, footer, sidebar, species cards, and species pages to link to `/formulation` and the canonical studio URLs via `getFormulationStudioHref()`.
- Added `findSpeciesByRoute()` and `getFormulationStudioHref()` helpers in `lib/species.ts`.
- Added `components/SiteChrome.tsx` so studio routes use the studio sidebar layout without the site header/footer; studio detection is case-insensitive.

## Failure-state verification fix

During E2E verification of the relocated Horse studio, two existing UI issues surfaced and were corrected without changing engine behavior:

1. `components/ValidatedFormulationBuilder.tsx` now retains the latest failed pipeline result separately from the last successful result. A first-attempt failure (such as an infeasible limestone-only ration) renders the structured failure panel (`No feasible formulation found`) instead of only an inline error; a failed retry after a previous success still preserves the previous result and stale marker.
2. `e2e/horse-formulation.spec.ts` stale-retry test now changes weight from 500 kg to 600 kg instead of 550 kg. Canonical Horse requirement data supports discrete weights (200, 400, 500, 600, 700, 800, 900 kg); 550 kg legitimately returns an upstream `WEIGHT_NOT_FOUND`/`UPSTREAM_STATUS_FAILURE` rather than a new result.

No engine formulas, units, objective policy, tolerances, data, or API contracts were changed.

## Tests and verification

- `pnpm web:unit` — 3 files / 50 tests PASS.
- `pnpm web:lint` — 0 errors (26 pre-existing warnings).
- `pnpm web:build` — PASS; routes include `/formulation` and `/formulation/[species]/studio` with 8 SSG paths.
- Playwright on production (`next start --port 3000`): `pnpm web:test e2e/species-navigation.spec.ts e2e/horse-formulation.spec.ts --reporter=line --workers=2` — **60 passed**.
- Prettier check on changed files — PASS.
- No commit, stage, push, merge, reset, or stash was performed; pre-existing dirty-tree changes were preserved.

## Modified/new files (routing scope)

- `app/formulation/page.tsx`, `app/formulation/[species]/studio/page.tsx`
- `components/FormulationStartPage.tsx`, `components/FormulationStudioPage.tsx`, `components/formulation-studio-layout.tsx`, `components/SiteChrome.tsx`
- `components/FormulationTable.tsx`, `components/FormulationStudioPage` usage
- `components/ValidatedFormulationBuilder.tsx` (first-attempt failure visibility)
- `components/SiteHeader.tsx`, `components/Nav.tsx`, `components/SiteFooter.tsx`, `components/SpeciesCard.tsx`, `components/SpeciesView.tsx`
- `lib/species.ts`, `next.config.ts`
- `e2e/species-navigation.spec.ts`, `e2e/horse-formulation.spec.ts`
- Deleted legacy per-species formulation routes and obsolete formulation page components.

## Limitations

- Only Horse executes the verified engine path; other species remain demo workspaces with explicit readiness/no-feed-data states.
- Least-cost/cost/price/currency remains deferred; feasibility-only remains the approved objective.
- Old URLs remain available only as permanent redirects to the new studio routes.
