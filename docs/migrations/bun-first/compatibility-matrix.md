# Tool Compatibility Matrix — Bun-First Migration Phase 01

This document classifies every tool in the VeTwo Feed Formulation monorepo according to
its migration compatibility for Bun adoption. Classifications follow the Phase 01
definitions:

1. **BUN_NATIVE_REPLACEMENT** — Bun provides the required functionality natively.
2. **BUN_COMPATIBLE** — Existing tool can run under Bun without replacement.
3. **SPECIALIZED_TOOL_REQUIRED** — Existing tool remains necessary; no Bun equivalent.
4. **BAZEL_MANAGED** — Tool must be integrated through Bazel.
5. **INCOMPATIBLE** — Requires investigation or remediation.
6. **DEPRECATED** — Already retired or no longer used.
7. **UNKNOWN** — Insufficient evidence; further investigation required.

---

## Runtime Execution

| Tool      | Responsibility                | Invocation                                | Packages            | Classification         | Evidence                            | Risk | Changes Required                     |
| --------- | ----------------------------- | ----------------------------------------- | ------------------- | ---------------------- | ----------------------------------- | ---- | ------------------------------------ |
| `node`    | JavaScript/TypeScript runtime | `node scripts/...`, `node -e "..."`       | Root, packages/core | BUN_NATIVE_REPLACEMENT | Bun runs all tested TS/JS scripts   | Low  | Replace `node` with `bun` in scripts |
| `bun`     | JavaScript/TypeScript runtime | `bun scripts/...`                         | None currently      | BUN_NATIVE_REPLACEMENT | Bun 1.4.0 installed; runs all TS/JS | Low  | Adopt as primary runtime             |
| `tsx`     | TypeScript execution          | `pnpm exec tsx scripts/...`, `tsx --test` | Root, packages/core | BUN_COMPATIBLE         | Bun runs `.ts` files natively       | Low  | Can replace `tsx` with `bun`         |
| `ts-node` | TypeScript execution          | Not found                                 | —                   | DEPRECATED             | Not used in repo                    | None | None                                 |

---

## Script Execution

| Tool          | Responsibility           | Invocation                                 | Packages            | Classification | Evidence                                       | Risk | Changes Required               |
| ------------- | ------------------------ | ------------------------------------------ | ------------------- | -------------- | ---------------------------------------------- | ---- | ------------------------------ |
| `pnpm exec`   | Package script execution | `pnpm exec tsx ...`, `pnpm exec madge ...` | Root, packages/core | BUN_COMPATIBLE | pnpm remains install manager; Bun runs scripts | Low  | Change `pnpm exec tsx` → `bun` |
| `tsx`         | TS script runner         | `tsx scripts/...`                          | packages/core       | BUN_COMPATIBLE | Bun executes `.ts` natively                    | Low  | Migrate to `bun`               |
| Shell scripts | Automation               | Not found                                  | —                   | DEPRECATED     | No shell scripts in repo                       | None | None                           |

---

## TypeScript

| Tool                         | Responsibility                        | Invocation               | Packages            | Classification         | Evidence                                                                   | Risk | Changes Required                                |
| ---------------------------- | ------------------------------------- | ------------------------ | ------------------- | ---------------------- | -------------------------------------------------------------------------- | ---- | ----------------------------------------------- |
| `tsc`                        | Type checking                         | `tsc --noEmit`, `tsc -p` | packages/core, root | BUN_COMPATIBLE         | Bun uses its own TS checker; `tsc` still needed for declaration generation | Low  | Keep `tsc` for typecheck; Bun for transpilation |
| `tsserver`                   | Language server                       | Not found                | —                   | UNKNOWN                | Not configured in repo                                                     | None | None                                            |
| `typescript-language-server` | LSP                                   | Not found                | —                   | UNKNOWN                | Not configured                                                             | None | None                                            |
| Bun TS checker               | Runtime transpilation + type checking | `bun --bun`              | None                | BUN_NATIVE_REPLACEMENT | Bun has built-in TS support                                                | Low  | Use for runtime; keep `tsc` for declarations    |

---

## Build and Bundling

| Tool      | Responsibility         | Invocation                             | Packages      | Classification            | Evidence                                                                             | Risk   | Changes Required                                                                                 |
| --------- | ---------------------- | -------------------------------------- | ------------- | ------------------------- | ------------------------------------------------------------------------------------ | ------ | ------------------------------------------------------------------------------------------------ |
| `tsup`    | Bundle generation      | `tsup`, `tsup --watch`                 | packages/core | SPECIALIZED_TOOL_REQUIRED | tsup produces ESM + dts + sourcemap output; repo depends on this exact output format | Medium | Keep tsup; Bun can be used for script invocation but not replacement without output verification |
| `esbuild` | Transpilation/bundling | Via tsup internally                    | packages/core | BUN_COMPATIBLE            | Bun bundles natively; esbuild used by tsup                                           | Low    | Verify output parity if replacing                                                                |
| `rollup`  | Bundling               | Not found                              | —             | DEPRECATED                | Not used                                                                             | None   | None                                                                                             |
| `webpack` | Bundling               | Not found                              | —             | DEPRECATED                | Not used                                                                             | None   | None                                                                                             |
| `vite`    | Dev server/bundler     | Not found                              | —             | DEPRECATED                | Not used                                                                             | None   | None                                                                                             |
| Next.js   | Web framework build    | `next build`, `next dev`, `next start` | Root (`app/`) | SPECIALIZED_TOOL_REQUIRED | Next.js 16 with Turbopack; Bun support for Next.js is limited and version-dependent  | High   | Keep Next.js on Node; verify Bun compatibility separately                                        |

---

## Testing

| Tool            | Responsibility           | Invocation                             | Packages      | Classification            | Evidence                                                               | Risk | Changes Required                              |
| --------------- | ------------------------ | -------------------------------------- | ------------- | ------------------------- | ---------------------------------------------------------------------- | ---- | --------------------------------------------- |
| `vitest`        | Unit/integration testing | `vitest run`, `vitest --ui --coverage` | packages/core | BUN_COMPATIBLE            | Vitest runs under Bun                                                  | Low  | Can migrate to Bun Test Runner in later phase |
| `vite-node`     | Test runner              | Not used directly                      | —             | UNKNOWN                   | Vitest uses vite-node internally                                       | None | None                                          |
| Jest            | Testing                  | Not found                              | —             | DEPRECATED                | Not used                                                               | None | None                                          |
| Playwright      | E2E browser testing      | `playwright test`                      | Root (`e2e/`) | SPECIALIZED_TOOL_REQUIRED | Browser automation requires Playwright; Bun Test Runner cannot replace | High | Keep Playwright                               |
| Bun Test Runner | Testing                  | `bun test`                             | None          | BUN_NATIVE_REPLACEMENT    | Bun has built-in test runner                                           | Low  | Deferred to later phase                       |

---

## Quality Tooling

| Tool              | Responsibility            | Invocation                                            | Packages      | Classification            | Evidence                                                               | Risk   | Changes Required                        |
| ----------------- | ------------------------- | ----------------------------------------------------- | ------------- | ------------------------- | ---------------------------------------------------------------------- | ------ | --------------------------------------- |
| ESLint            | Linting                   | `eslint app components lib`                           | Root          | SPECIALIZED_TOOL_REQUIRED | ESLint 9 with flat config; Bun lint exists but rule ecosystem differs  | Medium | Keep ESLint; Bun lint deferred          |
| Prettier          | Formatting                | `prettier --write .`, `prettier --check .`            | packages/core | BUN_COMPATIBLE            | Bun has built-in formatter; Prettier output must be verified identical | Low    | Can migrate to `bun fmt` in later phase |
| `madge`           | Circular dependency check | `madge --extensions ts calc cli --circular`           | packages/core | SPECIALIZED_TOOL_REQUIRED | Graph analysis tool; no Bun equivalent                                 | Low    | Keep madge                              |
| `publint`         | Package lint              | `publint`                                             | packages/core | SPECIALIZED_TOOL_REQUIRED | Package quality linting; no Bun equivalent                             | Low    | Keep publint                            |
| `license-checker` | License scanning          | `license-checker`                                     | packages/core | SPECIALIZED_TOOL_REQUIRED | No Bun equivalent                                                      | Low    | Keep license-checker                    |
| `secretlint`      | Secret scanning           | `secretlint`                                          | packages/core | SPECIALIZED_TOOL_REQUIRED | No Bun equivalent                                                      | Low    | Keep secretlint                         |
| `changeset`       | Versioning/changelog      | `changeset`, `changeset version`, `changeset publish` | Root          | SPECIALIZED_TOOL_REQUIRED | Release management; no Bun equivalent                                  | Low    | Keep changeset                          |

---

## Node.js-Specific Tooling

| Tool          | Responsibility        | Invocation                       | Packages            | Classification | Evidence                                                                             | Risk | Changes Required                            |
| ------------- | --------------------- | -------------------------------- | ------------------- | -------------- | ------------------------------------------------------------------------------------ | ---- | ------------------------------------------- |
| `open`        | Open URLs/files       | `node -e "require('open')(...)"` | packages/core       | BUN_COMPATIBLE | Bun has `open()` API natively                                                        | Low  | Replace with Bun `open()`                   |
| `@types/node` | Node type definitions | Dev dependency                   | Root, packages/core | BUN_COMPATIBLE | Bun provides its own types; `@types/node` may still be needed for Node-specific code | Low  | Keep for Node-compat code; evaluate removal |

---

## Bazel-Managed Tools

| Tool               | Responsibility                    | Packages      | Classification | Evidence                                                                         |
| ------------------ | --------------------------------- | ------------- | -------------- | -------------------------------------------------------------------------------- |
| `rules_nodejs`     | Node.js toolchain for Bazel       | All           | BAZEL_MANAGED  | MODULE.bazel declares `rules_nodejs` 6.7.7                                       |
| `aspect_rules_js`  | npm package translation for Bazel | All           | BAZEL_MANAGED  | MODULE.bazel declares `aspect_rules_js` 3.6.1                                    |
| `aspect_rules_ts`  | TypeScript rules for Bazel        | All           | BAZEL_MANAGED  | MODULE.bazel declares `aspect_rules_ts` 3.10.1                                   |
| `bazel_skylib`     | Bazel standard library            | All           | BAZEL_MANAGED  | MODULE.bazel declares `bazel_skylib` 1.9.2                                       |
| `rules_shell`      | Shell command rules               | All           | BAZEL_MANAGED  | MODULE.bazel declares `rules_shell` 0.8.0                                        |
| `tsup` (via Bazel) | Bundle generation                 | packages/core | BAZEL_MANAGED  | packages/core/BUILD.bazel doesn't directly call tsup, but tsup is the build tool |

---

## Classification Summary

| Classification            | Count | Tools                                                                                                              |
| ------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------ |
| BUN_NATIVE_REPLACEMENT    | 4     | `node`→`bun`, `bun`, Bun TS checker, Bun Test Runner                                                               |
| BUN_COMPATIBLE            | 9     | `tsx`, `pnpm exec`, `esbuild`, `vitest`, Prettier, `open`, `@types/node`, `node:` imports, `process.*`             |
| SPECIALIZED_TOOL_REQUIRED | 10    | tsup, Next.js, Playwright, ESLint, madge, publint, license-checker, secretlint, changeset, `@types/node` (partial) |
| BAZEL_MANAGED             | 6     | rules_nodejs, aspect_rules_js, aspect_rules_ts, bazel_skylib, rules_shell, tsup-via-Bazel                          |
| INCOMPATIBLE              | 0     | —                                                                                                                  |
| DEPRECATED                | 3     | ts-node, rollup, webpack, vite                                                                                     |
| UNKNOWN                   | 3     | tsserver, typescript-language-server, vite-node                                                                    |

**Key finding:** No tools are classified as INCOMPATIBLE with Bun. The primary migration path is replacing `node` and `tsx` invocation with `bun`, while keeping specialized tools (tsup, Next.js, Playwright, ESLint, etc.) unchanged.
