# AGENTS.md — Feed-Formulation

Guidance for AI agents working in this repository.

## Project overview

- Domain repository inside the VeTwo Super Monorepo. Nx orchestrates tasks and
  the Root pnpm workspace owns installation (`packageManager: pnpm@11.21.0` is
  the historical domain policy; installs run from the Root).
- `packages/` — workspace packages and libraries (`@vetwo/feed-core` = core
  feed-formulation logic + the generated `@vetwo/feed-data-*` packages).
- `apps/` — runnable applications.
- `data/` — canonical data sources; `generated/` — generated species packages
  and output formats; `md/` — data-platform documentation.
- See `README.md` for the full command list (`pnpm build:domain/test:domain/
  typecheck:domain/verify:domain/ci`, `pnpm data:*`). Run tasks through Nx
  (`pnpm nx ...` from the Root or the `:domain` scripts here) and installs from
  the Root only — never add a nested workspace or switch package managers.

## VeTwo Packages and Skills

VeTwo packages installed under `node_modules/@vetwo/` ship their own
documentation, and project-local AI skills for them live in
`.opencode/skills/`. When working with a VeTwo package or its APIs, follow
these rules:

1. Discover the **smallest set of `.opencode/skills/` skills** relevant to the
   current task — select by task keywords (e.g. nutrition math, unit
   conversion, LP coefficients, feed data, web UI), not by loading everything.
2. **Read the full `SKILL.md` of every selected skill** before planning or
   editing any code that touches its package.
3. Use the matching VeTwo package skill whenever you work **with that package
   or its APIs** (imports, function/class names, types, errors, unit symbols).
4. **Prefer documented public exports** over internal implementation details;
   never invent APIs, package capabilities, or examples — verify against the
   installed package's README/docs or installed type declarations.
5. Follow the package's **documented constraints and test requirements**
   (architectural boundaries, error behavior, float-precision comparisons).
6. **Load additional VeTwo skills when the task crosses package boundaries**
   (e.g. nutrition calculations that interact with generated feed-data
   packages).
7. **Avoid loading every skill** for unrelated work (styling, docs, data
   pipeline, infrastructure).
8. **Report** in your final summary: which skills were loaded, which were
   unavailable, and which checks were actually executed.

### Skill-routing index

| Package                        | Skill                                     | Notes                                                          |
| ------------------------------ | ----------------------------------------- | -------------------------------------------------------------- |
| `@vetwo/nutrition-units` 0.0.1 | `.opencode/skills/vetwo-nutrition-units/` | Nutrition math, basis conversion, LP coefficients, unit schema |

Currently documented packages: **`@vetwo/nutrition-units`** (direct dependency
at the root; full published README + shipped examples).

Known VeTwo packages **without** a dedicated skill:

- `@vetwo/units` 0.0.1 — installed transitively as the dependency of
  `@vetwo/nutrition-units` (also described in its README as a required peer).
  Its installed `README.md` is **empty (0 bytes)**, so the documentation needed
  for a reliable standalone skill is missing; only its installed type
  declarations (`node_modules/.pnpm/@vetwo+units@0.0.1/node_modules/@vetwo/units/dist/index.d.ts`)
  describe its API. The `@vetwo/nutrition-units` skill documents the
  `@vetwo/units` utilities it is known to be used with (Quantity, error
  classes) as far as they are covered by the nutrition-units docs. Re-examine
  this package after any version bump in case documentation is published.
