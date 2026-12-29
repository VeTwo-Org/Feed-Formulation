# Legacy Core & Calc Migration — Documentation Index

## Latest Audit Update — 2026-12-25

### Current verified state

Legacy `formulate()` remains the production path; new architecture (optimization-*, requirements, consumption, animal-status, business-input, workflow-learning) is implemented but unwired. Phase 01 (audit) complete; phases 02–11 planned.

### New findings

DE contract mismatch (requirements API Mcal/kg vs solver reqDE_mcal total Mcal/day); moisture not implemented; debug console.log leftovers; highs version drift; workflow-learning verify blocked by pre-existing core tsup dts error.

### Changes to previous conclusions

None superseded; confirms Phase 01 readiness. See `13-master-workflow-audit.md`.

### Remaining gaps

Formulation domain translator, non-horse support, moisture, DE bridge, legacy cleanup.

### Updated next actions

Phase 02: characterization tests + correctness fixtures (test-only).

### Evidence and related reports

`docs/legacy-core-migration/13-master-workflow-audit.md`, `06-legacy-to-new-migration-matrix.md`, `11-risks-and-open-decisions.md`.

---

## Previous Report History

"

Authoritative documentation for migrating `packages/core/calc` onto the new
architecture (optimization engine, units packages, generated feed-data packages,
animal status, requirements, consumption) while preserving scientific behavior.

## Status

- **Phase 01 — Forensic Audit & Migration Roadmap: COMPLETE — READY FOR PHASE 02**
- Report: `12-phase-01-report.md`
- Scope of Phase 01: documentation and read-only baseline verification only.
  No production code, scientific data, formulas, units, APIs, dependencies,
  generated packages, or lockfiles were changed; no legacy files removed; no
  commit/merge/push.
- Pending follow-up feature (not started): per-species formulation-table
  subpage for all species using each species' own canonical parameters and
  preserving the monochrome token system.

## Document Map

| Doc                                            | Purpose                                                                                          | State    |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------- |
| `01-repository-baseline.md`                    | Baseline tooling, package manifests, executed read-only checks/exit codes, pre-existing failures | Complete |
| `02-legacy-core-inventory.md`                  | File/symbol inventory of `calc/` and data coupling                                               | Complete |
| `03-calc-deep-dive.md`                         | Verified legacy pipeline, formulas, units, validation/failure paths, quirks                      | Complete |
| `04-current-calculation-flows.md`              | Current legacy/new Mermaid flows + proposed future flow (explicitly marked)                      | Complete |
| `05-new-architecture-capabilities.md`          | Verified capabilities/limitations and species data coverage                                      | Complete |
| `06-legacy-to-new-migration-matrix.md`         | Symbol-level matrix with migration statuses and missing replacements                             | Complete |
| `07-target-architecture.md`                    | Target layers, API shape, species extensibility rules                                            | Complete |
| `08-scientific-and-numerical-compatibility.md` | Provenance, units/basis, formula parity register, tolerances, missing-data policy                | Complete |
| `09-test-and-parity-strategy.md`               | Characterization/oracle/differential/edge/integration/UI test plan and gates                     | Complete |
| `10-phased-migration-roadmap.md`               | Phases 02–11 scope, dependencies, exit criteria, gate checklist                                  | Complete |
| `11-risks-and-open-decisions.md`               | Scientific/data/technical risks and decisions requiring domain ownership                         | Complete |
| `12-phase-01-report.md`                        | Phase 01 report, baseline results, blockers, Phase 02 conditions                                 | Complete |

## Matrix Status Vocabulary

`KEEP`, `REUSE_NEW`, `ADAPT`, `SPLIT`, `REIMPLEMENT`, `DEFER`,
`REMOVE_AFTER_PARITY`, `BLOCKED`. Missing replacements must be written explicitly
as "none yet" with blocking impact; never omit a gap.

## Mandatory Future-Agent Migration Protocol

Every future phase (Phase 02+) MUST:

1. Read `AGENTS.md`, this index, the previous phase report, and the relevant
   supporting docs before touching code.
2. Inspect the actual current source and reconcile documentation against it;
   record discrepancies.
3. Resolve prior-phase blockers/conditions relevant to the phase before adding
   new changes; do not proceed past unresolved scientific/data blockers silently.
4. Identify the matrix entries (`06-legacy-to-new-migration-matrix.md`) being
   addressed and keep their statuses accurate.
5. Respect phase scope in `10-phased-migration-roadmap.md`; do not change
   scientific calculations, formulas, canonical data, units, or public APIs
   except with explicit decision + parity tests.
6. Preserve pre-existing working-tree changes; never reset/stash/commit/merge/push
   unless explicitly authorized.
7. Run characterization/parity tests plus relevant safe verification gates; record
   exact commands, exit codes, and pre-existing failures separately from new ones.
8. Never fabricate data, runtime traces, or scientific values. Surface unsupported
   species/data explicitly (e.g., Poultry empty data, non-horse missing
   consumption/minerals/resolvers).
9. Update implementation, tests, this documentation set (matrix + phase report),
   and `AGENTS.md`/`ROADMAP.md` status to actual outcome.
10. Classify outcome honestly (`COMPLETE`, `COMPLETE WITH CONDITIONS — REVIEW
REQUIRED`, or `BLOCKED`) with explicit completed/blocked/deferred items.
11. If workflow definitions/educational metadata change, regenerate artifacts via
    the provided generators and pass `workflow:audit`; never hand-edit generated
    files.

## Known Conditions Carried Into Phase 02

- Pre-existing failures documented in `01-repository-baseline.md` (workflow-learning
  `verify` check-types, root tsc errors, core prettier debt, core tsup dts
  sourcemap issue) are not Phase 01 regressions and must not be masked.
- Non-horse formulation remains blocked by missing canonical data/resolvers and
  the Horse-only mineral-limit registry; do not invent replacements.
- Pending per-species formulation-table subpage must use canonical data only and
  the monochrome token system, with explicit empty/unavailable states.
