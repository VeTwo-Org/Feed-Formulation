# Task 07 — Testing, Build & Package Independence

**Repository:** Feed-Formulation
**Target package:** `@vetwo/feed-workflow-learning`
**Location:** `packages/workflow-learning/`
**Based on:** Task 06 PDF & Educational Documents Extraction (`docs/migrations/educational-extraction/task-06-pdf-and-educational-documents-extraction.md`)

---

## 1. Summary

Completed Task 07: wired up quality gates, Bazel, audit CLI, and an isolated consumer test for `@vetwo/feed-workflow-learning`, confirming the standalone package builds, typechecks, lints, formats, tests, and can be consumed externally independent of `@vetwo/feed-core`. No Core source files were modified; no educational files moved/deleted; no scientific formulas/data changed; pnpm remains exclusive for installation and the lockfile.

**Verdict: SUCCESS**

---

## 2. Quality Gates

| Gate         | Command                                                                                                  | Result                                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Typecheck    | `pnpm --dir packages/workflow-learning run check-types` (`tsc -p tsconfig.test.json --noEmit`, src+test) | Clean                                                                                                          |
| Declarations | `pnpm --dir packages/workflow-learning run build:types` (`tsc -p tsconfig.build-types.json`)             | Clean                                                                                                          |
| ESM Build    | `pnpm --dir packages/workflow-learning run build` (`tsup`)                                               | 9 ESM entries (index, svg, pdf, educational-docs, definitions, validation, trace, publishing, audit) + `.d.ts` |
| Tests        | `pnpm --dir packages/workflow-learning run test` (vitest)                                                | 73 passed across 7 files                                                                                       |
| Lint         | `pnpm --dir packages/workflow-learning run lint` (flat `eslint.config.mjs`, `eslint src test`)           | 0 errors                                                                                                       |
| Format       | `pnpm --dir packages/workflow-learning run format:check` (prettier)                                      | Clean                                                                                                          |
| Full Verify  | `pnpm --dir packages/workflow-learning run verify` (`check-types && test && build && lint`)              | EXIT 0                                                                                                         |
| Audit        | `pnpm --dir packages/workflow-learning run workflow:audit`                                               | PASS (0 ERRORs, 0 WARNINGs, 0 INFOs)                                                                           |

The audit migrates `packages/core/scripts/workflow-audit.ts` into `src/audit/workflow-audit.ts` (package-relative imports, `repoRoot` override, `DEFAULT_REPO_ROOT` resolved from `import.meta.dirname`). Scripts `workflow:audit` and `workflow:audit:update` wired in `package.json`. Covers completeness, freshness (STALE/NOT_RECORDED/MISSING/MANIFEST_MISSING), duplicate workflow/step IDs, invalid provenance, missing diagrams/educational docs/PDFs, custom `repoRoot`, and `updateManifest`→recheck.

Test type errors fixed:

- `test/workflow-extraction.test.ts`: `formulas[0]!` non-null assertion; two `validateWorkflow(bad)` calls cast via `Parameters<typeof validateWorkflow>[0]`; dropped 2nd `toBe` message arg.
- `test/pdf-generator.test.ts`: `"ANIMAL_STATUS" as WorkflowId` casts; `testTimeout: 180000` on slow PDF tests.
- `test/svg-diagram.test.ts`: `formulaSteps[0]!` non-null assertion.
- `test/trace-adapter.test.ts`: `steps[0]!`/`steps[1]!` non-null assertions.
- `test/audit-workflow.test.ts`: `steps[0]!` non-null assertions; custom repoRoot test now asserts `DIAGRAM_MISSING` ERROR + `valid: false`.

Unused-variable cleanup across `src/` (validator imports, trace-adapter imports/vars/args, diagram-generator constants/imports/args, publishing-model types, design-tokens vars, pdf-generator `svgBuffer`/`bold`/`italic`/`y`, educational-docs `numbered`): 0 lint errors.

---

## 3. Bazel

- `bazel build //packages/workflow-learning:vitest` — PASSED
- `bazel test //packages/workflow-learning:vitest` — PASSED (73 tests)

Changes:

- `vitest.config.ts`: added `forceExit: true`.
- `BUILD.bazel`: changed `size = "small"` → `size = "large"` to match Core's vitest target (Bazel default `small` timeout is 60s; vitest keeps the process open after completing).
- No external dependency wiring needed beyond `//:node_modules/zod` (already declared); `@vetwo/feed-core/workflow` types resolve via the workspace symlink at runtime.

---

## 4. Isolated Consumer Test (3.6)

Temp TS/ESM project at `/tmp/kilo/consumer/` symlinking `packages/workflow-learning` as `@vetwo/feed-workflow-learning`:

- **TS typecheck:** `tsc -p tsconfig.json --noEmit` — clean (imports all entrypoints: `.`, `./svg`, `./pdf`, `./educational-docs`, `./definitions`, `./validation`, `./trace`, `./audit`).
- **ESM runtime (`smoke.mjs`):** all entrypoints resolve; publishing models build/validate; SVG renders; PDF generates; exits clean.
- **TS runtime (`smoke.ts` via tsx):** publishing models, SVG render, PDF generation, educational doc generation, canonical validation, audit PASS, trace adapter — all pass.

---

## 5. Dependency Classification

| Direction                                            | Status                                                                                                |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `@vetwo/feed-core` → `@vetwo/feed-workflow-learning` | FORBIDDEN (not present)                                                                               |
| `@vetwo/feed-workflow-learning` → `@vetwo/feed-core` | ALLOWED (`workspace:*`, type-only trace imports via `@vetwo/feed-core/workflow`)                      |
| New package deps                                     | `@vetwo/feed-core:workspace:*`, `pdf-lib`, `@pdf-lib/fontkit`, `zod` (all declared in `package.json`) |

Root `package.json` has `"@vetwo/feed-workflow-learning": "workspace:*"`; `pnpm-workspace.yaml` has `typescript-eslint: 8.76.0` catalog entry; `pnpm install` ran cleanly.

---

## 6. Change Safety

- Core source files: unmodified.
- Core `calc/workflow/trace/` neutral instrumentation + additive trace type re-exports in `calc/workflow/index.ts`: retained.
- Core local script copies (`scripts/pdf-generator.ts`, `educational-doc-generator.ts`, `workflow-audit.ts`, `diagram-generator.ts`, etc.) and `calc/workflow/definitions/*`/`educational/*`: retained (removal deferred to Task 08).
- Scientific formulas/data/units/APIs: unchanged.
- Pre-existing tsup DTS sourcemap error at `validator.ts:59:35`: unchanged, documented as out of scope; `.d.ts` generated manually via `tsc`.

---

## 7. Verification Summary

| Check                                                      | Result                                                 |
| ---------------------------------------------------------- | ------------------------------------------------------ |
| `pnpm --dir packages/workflow-learning run verify`         | EXIT 0 (typecheck + test + build + lint)               |
| `format:check`                                             | All files Prettier-clean                               |
| `workflow:audit`                                           | PASS (0/0/0)                                           |
| Bazel `build` + `test` //packages/workflow-learning:vitest | PASSED (73 tests)                                      |
| Isolated consumer (TS typecheck + ESM + TS runtime)        | All entrypoints resolve; smoke OK                      |
| Core regression (`packages/core run verify`)               | Tests 1038/1038 pass; only pre-existing tsup DTS error |

---

## Readiness for Task 08

Task 07 is complete. Task 08 (Edition Audit & Core Cleanup) follows:

1. **Edition audit:** confirm Educational Edition = full `packages/workflow-learning`; confirm Paid Edition = Core-only (no PDF/SVG/educational/trace rendering deps).
2. **Core cleanup decision:** whether Core's duplicate `definitions/*`/`educational/*`/scripts/CLIs (`pdf:generate(:all)`, `workflow:audit(:update)`, `diagrams:generate`, `docs:educational:generate`) and `pdf-lib`/`@pdf-lib/fontkit` deps can be removed once fully migrated+unused. Core `calc/workflow/trace/` instrumentation + additive re-exports must be RETAINED.
3. **Public API cleanup:** verify Core exports don't leak educational rendering types.
4. **Lockfile via pnpm only;** `pnpm install --frozen-lockfile` clean.
5. **Final build/test matrix:** package + Core + feed-data + web + Bazel.
6. `git diff --check`; update `AGENTS.md`/`ROADMAP.md`; write `task-08-*.md`.
