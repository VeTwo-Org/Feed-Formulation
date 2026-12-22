# Phase W1 — Documentation Governance

Stable workflow identifier: `GOV-01`

## 1. Workflow Definition

### Workflow ID: `GOV-01`

**Title:** Documentation Governance Setup

**Execution order and dependencies:**

1. `GOV-01-01` — Establish documentation standards (prerequisite for all later phases)
2. `GOV-01-02` — Define phase tracking model W1–W7 (depends on GOV-01-01)
3. `GOV-01-03` — Define four-way data provenance classification (depends on GOV-01-01)
4. `GOV-01-04` — Integrate governance into AGENTS.md (depends on GOV-01-01, GOV-01-02, GOV-01-03)
5. `GOV-01-05` — Integrate governance into ROADMAP.md (depends on GOV-01-04)
6. `GOV-01-06` — Create Phase W1 report document (this document; depends on GOV-01-01 through GOV-01-05)

**Responsible operations:**

| Step ID   | Operation                      | Description                                                                     |
| --------- | ------------------------------ | ------------------------------------------------------------------------------- |
| GOV-01-01 | Standards establishment        | Define mandatory workflow documentation requirements per AGENTS.md sections 1–8 |
| GOV-01-02 | Phase tracking model           | Define stable additive phase identifiers W1–W7                                  |
| GOV-01-03 | Data provenance classification | Define Canonical / Generated / Runtime / Derived four-way classification        |
| GOV-01-04 | AGENTS.md integration          | Add Section 9 "Documentation Governance (Phase W1–W7)" to AGENTS.md             |
| GOV-01-05 | ROADMAP.md integration         | Add "Documentation Governance — Phase W1–W7" initiative to ROADMAP.md           |
| GOV-01-06 | Phase report creation          | Create `docs/workflow-learning/phase-01-documentation-governance.md`            |

**Input parameters and origins:** None. This is a documentation-only governance operation.

**Data providers, datasets, files, lookup keys, and retrieved values:**

- `AGENTS.md` — repository agent guidance file; Section 8 modified, Section 9 added
- `ROADMAP.md` — repository roadmap file; new initiative section added
- `docs/workflow-learning/phase-01-documentation-governance.md` — created as this document

**Intermediate and final outputs:**

- Intermediate: AGENTS.md Section 9 added (step GOV-01-04)
- Intermediate: ROADMAP.md Phase W1–W7 section added (step GOV-01-05)
- Final: `docs/workflow-learning/phase-01-documentation-governance.md` (step GOV-01-06)

**Validation rules and failure paths:**

- AGENTS.md edit must not duplicate existing sections 1–8 or Definition of Done
- ROADMAP.md edit must place Phase W1–W7 before Backlog section
- No implementation, science, API, data, or export changes permitted
- `git diff --check` must pass (no whitespace errors)

**Units, dimensions, and conversions:** Not applicable — this is a documentation-only operation with no calculations.

**Mathematical formulas:** Not applicable — no mathematical calculations performed in this phase.

## 2. Mathematical Transparency

This phase performs no mathematical calculations. All operations are file creation and editing (documentation governance). No formulas, variables, units, or substitutions apply.

## 3. Actual Execution Trace

This is a pre-execution governance document. No runtime execution trace exists yet. Actual execution traces for W2–W7 will be recorded in their respective phase documents as test runs and validations occur.

## 4. Generated Educational Artifacts

Artifacts for Phase W1:

| Artifact                           | Path                                                          | Status                                                      |
| ---------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| Workflow definition                | `docs/workflow-learning/phase-01-documentation-governance.md` | Created                                                     |
| Educational Markdown documentation | `docs/workflow-learning/phase-01-documentation-governance.md` | Created (this document)                                     |
| AGENTS.md integration              | `AGENTS.md` Section 9                                         | Applied                                                     |
| ROADMAP.md integration             | `ROADMAP.md` Phase W1–W7 section                              | Applied                                                     |
| SVG workflow diagram               | Not applicable                                                | Skipped — governance phase has no execution flow to diagram |
| PDF study guide                    | Not applicable                                                | Skipped — not applicable to governance phase                |

## 5. Species Compatibility

Not applicable — documentation governance is species-agnostic and does not embed species-specific scientific assumptions.

## 6. Phase Completion Requirements

| Gate | Requirement                                          | Status                                        |
| ---- | ---------------------------------------------------- | --------------------------------------------- |
| 1    | Implementation tests pass                            | N/A — no implementation                       |
| 2    | Workflow definitions created or updated              | Complete — GOV-01 workflow defined            |
| 3    | Workflow definitions pass schema validation          | N/A — no JSON Schema used for governance docs |
| 4    | Diagrams generated and verified                      | Skipped — no diagram applicable               |
| 5    | Educational explanations generated                   | Complete — this document                      |
| 6    | Mathematical substitutions and units checked         | N/A — no calculations                         |
| 7    | Data provenance documented                           | Complete — four-way classification defined    |
| 8    | PDF and Web outputs generated                        | Skipped — not applicable                      |
| 9    | Documentation and generated artifacts synchronized   | Complete — AGENTS.md and ROADMAP.md updated   |
| 10   | AGENTS.md and ROADMAP.md reflect actual phase status | Complete — Phase W1 marked in progress        |

## 7. Previous Phase Continuity

No previous documentation governance phase exists. This is the inaugural W1 phase.

## 8. Change Safety

- Scientific calculations unchanged: none performed
- No fabricated data: none used
- No generated files manually modified: none applicable
- No tracing side effects introduced: none applicable
- No secrets or sensitive runtime data exposed: none applicable
- Existing APIs, features, data preserved: no implementation changes
- No commits, merges, or pushes: not performed

## Definition of Done

Phase W1 (Documentation Governance) is complete when:

1. AGENTS.md Section 9 defines W1–W7 phases and four-way data provenance classification
2. ROADMAP.md contains a Phase W1–W7 initiative section
3. `docs/workflow-learning/phase-01-documentation-governance.md` exists and documents the governance framework
4. `git diff --check` passes
5. No implementation, science, API, data, or export changes were made

**Status: in progress.**
