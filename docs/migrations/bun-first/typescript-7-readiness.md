# TypeScript 7 Readiness Audit — Bun-First Migration Phase 01

This document assesses the repository's readiness for the TypeScript 7 migration
(planned for Phase 03). As of the 2026-12-21 dependency upgrade, TypeScript is
pinned to **6.0.3** (see "Current State" below); TypeScript 7.1.2 is the latest
release but is DEFERRED because it is incompatible with the latest lint tooling
(`typescript-eslint@8.76` and `eslint-config-next@16.5.3` both require
TypeScript `<6.1.0`). See `dependency-upgrade-latest.md` for the full rationale.

## Current TypeScript State

| Item                               | Value                           | Location                      |
| ---------------------------------- | ------------------------------- | ----------------------------- |
| Root TypeScript version            | 6.0.3 (catalog)                 | `pnpm-workspace.yaml` catalog |
| Bazel TypeScript version           | 5.9.3                           | `MODULE.bazel`                |
| Root tsconfig target               | ES2017                          | `tsconfig.json`               |
| Base tsconfig target               | ES2022                          | `tsconfig.base.json`          |
| Root tsconfig module               | esnext                          | `tsconfig.json`               |
| Base tsconfig module               | ESNext                          | `tsconfig.base.json`          |
| Root tsconfig moduleResolution     | bundler                         | `tsconfig.json`               |
| Base tsconfig moduleResolution     | Bundler                         | `tsconfig.base.json`          |
| Root tsconfig strict               | true                            | `tsconfig.json`               |
| Base tsconfig strict               | true                            | `tsconfig.base.json`          |
| Root tsconfig noEmit               | true                            | `tsconfig.json`               |
| Base tsconfig declaration          | true                            | `tsconfig.base.json`          |
| Root tsconfig isolatedModules      | true                            | `tsconfig.json`               |
| Base tsconfig verbatimModuleSyntax | true                            | `tsconfig.base.json`          |
| Root tsconfig exclude              | node_modules, bazel-*, packages | `tsconfig.json`               |
| Core tsconfig extends              | ../../tsconfig.base.json        | `packages/core/tsconfig.json` |
| Core tsconfig outDir               | dist                            | `packages/core/tsconfig.json` |
| Core tsconfig rootDir              | .                               | `packages/core/tsconfig.json` |

## TypeScript 7 Compatibility Considerations

### Breaking Changes to Investigate (Phase 03)

TypeScript 7 may introduce breaking changes affecting:

1. **`verbatimModuleSyntax`** — Already enabled in base config; TypeScript 7 may change behavior or defaults.
2. **`moduleResolution: "bundler"`** — TypeScript 7 may refine or deprecate this mode.
3. **Declaration generation** — TypeScript 7 may change `.d.ts` emit format, affecting `packages/core` public exports.
4. **`isolatedModules`** — Already enabled; TypeScript 7 may impose stricter requirements.
5. **Target/lib settings** — ES2017 (root) and ES2022 (base) may need review for TypeScript 7 language features.
6. **Compiler API usage** — Any custom tooling using TypeScript's compiler API may need updates.

### Files Using TypeScript Compiler API

| File       | Usage | Risk |
| ---------- | ----- | ---- |
| None found | —     | Low  |

No repository code directly uses TypeScript's compiler API. All type checking is via `tsc --noEmit` or `tsup --dts`.

### Project References

| File                          | References                         | Status                                          |
| ----------------------------- | ---------------------------------- | ----------------------------------------------- |
| `packages/core/tsconfig.json` | Extends `../../tsconfig.base.json` | Simple extends, no composite project references |
| Root `tsconfig.json`          | Standalone, excludes `packages/`   | Root and package configs are separate           |

No complex project reference graph exists. TypeScript 7 migration should be straightforward from a project references perspective.

### Declaration Generation

| Package            | Declaration Output                                                                                                                                                                   | Location     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| `@vetwo/feed-core` | `dist/main.d.ts`, `dist/forceDynamicFormulation.d.ts`, `dist/softDynamicFormulation.d.ts`, `dist/requirements/index.d.ts`, `dist/consumption/index.d.ts`, `dist/workflow/index.d.ts` | `tsup --dts` |

TypeScript 7 must produce declaration output compatible with the existing `exports` map in `packages/core/package.json`.

### TSConfig Files Inventory

| File                               | Purpose                                      |
| ---------------------------------- | -------------------------------------------- |
| `tsconfig.json`                    | Root typecheck config (excludes `packages/`) |
| `tsconfig.base.json`               | Base config extended by packages             |
| `packages/core/tsconfig.json`      | Core package typecheck + build config        |
| `packages/core/tsconfig.test.json` | Core test typecheck config                   |

### Readiness Assessment

| Area                         | Readiness | Notes                                                                                                                              |
| ---------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| tsconfig compatibility       | HIGH      | Simple configs, no complex project references                                                                                      |
| Declaration generation       | MEDIUM    | tsup `--dts` output must remain compatible                                                                                         |
| Compiler API usage           | HIGH      | No direct compiler API usage                                                                                                       |
| Target/lib settings          | MEDIUM    | ES2017/ES2022 may need review for TS 7                                                                                             |
| `verbatimModuleSyntax`       | HIGH      | Already enabled; likely compatible                                                                                                 |
| `isolatedModules`            | HIGH      | Already enabled; likely compatible                                                                                                 |
| Bazel TypeScript integration | MEDIUM    | `aspect_rules_ts` 3.10.1 pinned in MODULE.bazel; Bazel uses its own TS 5.9.3 (decoupled from pnpm TS 6.0.3); Bazel build/test PASS |

## TypeScript 7 Deferral (2026-12-21)

TypeScript 7.1.2 is the latest stable release but is NOT adopted because:

1. **Lint-tooling peer conflict** — `typescript-eslint@8.76.0` and
   `eslint-config-next@16.5.3` (both latest) declare a TypeScript peer range of
   `>=4.8.4 <6.1.0`. TypeScript 7 violates this, so ESLint cannot correctly
   typecheck. The repository therefore pins TypeScript to 6.0.3 (latest stable
   satisfying `<6.1.0`).
2. **Node-global type resolution** — TypeScript 7 stopped auto-including Node
   globals (`crypto`, `console`, `process`) under the existing tsconfig; this is
   fixable via `types: ["node"]` (now added to `tsconfig.base.json`) but the lint
   peer conflict is not.

TS 7 should be revisited in Phase 03 once `typescript-eslint` / `eslint-config-next`
release versions supporting TypeScript 7, or if the lint toolchain is
migrated/changed. The migration plan below is unchanged.

## TypeScript 7 Migration Plan (Phase 03)

> **Phase 03 outcome (2026-12-21):** TypeScript 7.1.2 was evaluated and **NOT
> adopted** — it is the native port with no full JS Compiler API (`createProgram`/
> `createLanguageService`/`sys` undefined), no `tsserver`, and it breaks the latest
> lint peer range (`typescript-eslint`/`eslint-config-next` require TS `<6.1.0`).
> The repository was pinned to **6.0.3** (latest fully-functional: full API +
> `tsserver` + lint-compatible). Root `typescript` reverted from `7.1.2` to
> `catalog:` (6.0.3); lockfile regenerated; all gates green. See
> `phase-03-typescript-7-migration.md` for the full evaluation, verification gates,
> and go/no-go criteria for revisiting TS 7.1.2.

Historical plan (superseded by the Phase 03 outcome):

1. **Audit** TypeScript 7 release notes for breaking changes affecting `verbatimModuleSyntax`, `moduleResolution: "bundler"`, and declaration emit.
2. ~~Update catalog version in `pnpm-workspace.yaml` from 5.7.2 to TypeScript 7.x.~~ → Adopted **6.0.3** (latest functional); TS 7.1.2 deferred (see outcome above).
3. **Update** `MODULE.bazel` `typescript.deps(version = "7.x")` — deferred (Bazel uses its own pinned 5.9.3; full Bazel alignment is a separate phase).
4. **Run** `tsc --noEmit` on root and all packages. ✅ (clean at 6.0.3)
5. **Verify** `tsup --dts` output matches existing `.d.ts` files. (core `--dts` has pre-existing `validator.ts` sourcemap error, version-independent; ESM OK)
6. **Update** Bazel `aspect_rules_ts` if needed for TypeScript 7 support. — deferred (Bazel on 5.9.3, build/test PASS)

**Phase 01 Decision:** TypeScript 7 migration is deferred to Phase 03. No TypeScript changes are made in Phase 01 or Phase 02.
**Phase 03 Decision:** TypeScript 7.1.2 evaluated and NOT adopted; repository pinned to 6.0.3. See `phase-03-typescript-7-migration.md`.
