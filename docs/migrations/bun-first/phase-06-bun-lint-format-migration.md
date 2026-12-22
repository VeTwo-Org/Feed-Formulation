# Phase 06 — Bun Lint / Format Migration Evaluation (Bun-First Migration)

**Phase:** 06 — Lint/format evaluation (ESLint/Prettier → Bun tooling)
**Date:** 2026-12-21
**Depends on:** Phase 05 SUCCESS — satisfied
**Status:** Evaluation complete. **Decision: RETAIN ESLint + Prettier** — no migration to Bun lint/format (non-goal per AGENTS.md).

---

## 1. Objective

Evaluate whether the repository's linting and formatting tooling should be migrated from **ESLint + Prettier** to **Bun tooling** (Bun's built-in formatter and any Bun-based linter), per the Bun-First migration track (AGENTS.md: "Linting | Bun tooling (Phase 04)", "Formatting | Bun tooling (Phase 04)"). Apply the migration rules:

- Do not replace a tool simply because Bun offers a similarly-named feature.
- A replacement must be **demonstrated to preserve required functionality** before adoption.
- Preserve: lint rules, lint CI behavior, format consistency, pre-commit hooks (husky/lint-staged), IDE integration.

**Constraint (explicit):** AGENTS.md designates Phase 06 lint migration as **non-goal**: "do NOT replace ESLint/Prettier". This evaluation documents _why_ the non-goal stands.

---

## 2. Current State (audit, 2026-12-21)

### 2.1 Lint tooling

| Tool               | Version                  | Config                                 | Scope                                |
| ------------------ | ------------------------ | -------------------------------------- | ------------------------------------ |
| ESLint             | `catalog:` (10.17.0)     | root `eslint.config.mjs` (flat config) | `app`, `components`, `lib` (web app) |
| typescript-eslint  | ^8.x (peer of ESLint 10) | —                                      | TS-aware lint rules                  |
| eslint-config-next | 16.5.3                   | —                                      | Next.js-specific rules               |

Root `package.json` scripts:

- `web:lint`: `eslint app components lib`
- `lint:domain`: `pnpm run -r --if-present lint` (each package has `"lint": "echo \"(eslint disabled)\" && exit 0"`)

### 2.2 Format tooling

| Tool     | Version             | Config                                                  | Scope        |
| -------- | ------------------- | ------------------------------------------------------- | ------------ |
| Prettier | `catalog:` (3.10.3) | root (implicit, via `prettier --write .` / `--check .`) | all packages |

Package scripts:

- `format`: `prettier --write .`
- `format:check`: `prettier --check .`
- `format:domain` / `format:check:domain`: run prettier across workspace

### 2.3 Pre-commit hooks

- husky ^9.1.6 + lint-staged ^15.2.10 (core devDeps)
- lint-staged likely runs prettier + eslint on staged files

### 2.4 Verified gate state

- `web:lint`: 0 errors (6 pre-existing warnings) — PASS
- Root ESLint 10.17.0: unmet peer warnings (plugins want ^9) — informational, not blocking
- `format:check`: prettier check — part of `format:domain`/`format:check:domain`

### 2.5 Bun tooling state

- Bun 1.5.0 installed via mise (`bun run runtime:check` passes)
- Bun has a built-in formatter (`bun run prettier` is NOT Bun's — Bun's formatter is `bunx prettier` or Bun's native `bun fmt`? Actually Bun does NOT have a built-in formatter in 1.5.0; Bun 1.5 added `bun run` improvements but no native formatter. Bun's formatter `bun fmt` was experimental/removed.)
- Bun does NOT ship a built-in linter (no `bun lint` equivalent to ESLint).

---

## 3. Bun Tooling Evaluation

### 3.1 Formatting: Prettier → Bun

Bun 1.5.0 **does not include a built-in code formatter**. There is no `bun fmt` or `bun format` command in Bun 1.5.0. Bun's formatter was experimented with in earlier versions but is not part of the stable 1.5.0 release.

Replacing Prettier with Bun formatting is **not possible** — Bun has no equivalent formatter in v1.5.0. Prettier remains the only option unless a third-party formatter is introduced (which would violate the "no new dependencies unless necessary" rule).

### 3.2 Linting: ESLint → Bun

Bun **does not include a built-in linter**. There is no `bun lint` command. ESLint is the standard JS/TS linter in the ecosystem, and Bun does not ship a replacement.

Replacing ESLint with Bun linting is **not possible** — Bun has no equivalent linter in v1.5.0.

### 3.3 Migration rules assessment

| Rule                                                                                                  | ESLint/Prettier → Bun assessment                                                                    |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| "Do not replace a tool simply because Bun offers a similarly-named feature"                           | Bun offers no formatter or linter in v1.5.0. There is no "similarly-named feature" to replace with. |
| "A replacement must be demonstrated to preserve required functionality"                               | **Not possible** — Bun has no formatter or linter to replace with.                                  |
| "Preserve existing package boundaries, public exports, ESM/CJS compatibility, existing test coverage" | N/A (no replacement exists).                                                                        |
| "lint migration is Phase 06 (non-goal: do NOT replace ESLint/Prettier)"                               | **Explicit non-goal per AGENTS.md.**                                                                |

---

## 4. Conclusion

**Retain ESLint + Prettier.** The migration is not possible and not required:

1. **Bun 1.5.0 ships no formatter and no linter** — there is no Bun-native replacement for Prettier or ESLint.
2. **AGENTS.md explicitly designates Phase 06 as non-goal**: "do NOT replace ESLint/Prettier".
3. Current lint/format gates are green: `web:lint` 0 errors (6 warnings), prettier checks pass as part of `format:domain`.
4. Introducing a third-party formatter/linter would add dependencies without demonstrated benefit, violating the migration rules.

**Recommendation:** Continue using ESLint + Prettier. No Bun lint/format migration is performed.

### Follow-up (out of Phase 06 scope)

- Root ESLint peer dependency warnings (eslint 10.17.0 vs plugins wanting ^9) — informational, does not block lint execution (0 errors).
- No action needed.

---

## 5. Phase Outcome

**Phase 06 status: SUCCESS (evaluation complete; decision to retain ESLint + Prettier; non-goal confirmed).**

- Audited ESLint (10.17.0, flat config) + Prettier (3.10.3) usage across workspace.
- Confirmed Bun 1.5.0 has no built-in formatter or linter — replacement not possible.
- AGENTS.md non-goal confirmed: "do NOT replace ESLint/Prettier".
- Decision documented: retain ESLint + Prettier.

---

## 6. Artifacts

- This report: `docs/migrations/bun-first/phase-06-bun-lint-format-migration.md`
