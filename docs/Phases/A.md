# Phase A — Token Governance & Hygiene

## VeTwo Feed Formulation — UI Design System Modernization

### 1. Mission

Execute Phase A of the approved UI Design System Modernization Roadmap.

Your mission is to establish a reliable, documented, and verifiable governance model for the existing design tokens.

This phase is foundational. Before normalizing components, themes, responsive layouts, or accessibility behavior, we must establish exactly:

- Which files define the actual runtime design tokens.
- Which files are documentation or declarative catalogues.
- How primitive, semantic, and component-level tokens relate to each other.
- How light and dark themes resolve token values.
- Which tokens are actively used, unused, duplicated, inconsistent, or obsolete.
- How future changes should be validated.
- How the project prevents token drift between CSS, JSON, documentation, and component usage.

**This is a governance and hygiene phase, not a visual redesign phase.**

Do not introduce broad UI changes or modify component behavior.

---

### 2. Mandatory Preparation

Before modifying anything:

1. Read the repository's `AGENTS.md`.
2. Read the current `ROADMAP.md`.
3. Locate and read the approved UI modernization roadmap.
4. Read all relevant existing design-system documentation.
5. Inspect the previous UI audit and its findings.
6. Inspect existing phase reports, if available.
7. Inspect the current Git status and diff.

Identify:

- Existing user modifications.
- Untracked files.
- Previously completed work.
- Existing failures.
- Relevant scripts and validation commands.

Do not overwrite, revert, or silently incorporate unrelated user changes.

If the approved roadmap cannot be located, stop and report the missing prerequisite instead of inventing a replacement.

---

### 3. Scope and Boundaries

#### In scope

- Token source-of-truth investigation.
- Token architecture documentation.
- CSS token inventory.
- JSON catalogue audit.
- Semantic and primitive token classification.
- Light/dark theme token mapping.
- Duplicate and unused token analysis.
- Naming consistency.
- Token lifecycle and deprecation rules.
- Validation strategy.
- Stale documentation correction.
- Minimal, justified token-level corrections.
- Tests and verification for all introduced changes.

#### Out of scope

Do NOT:

- Redesign application pages.
- Normalize React components.
- Change component APIs.
- Introduce a new theme library.
- Replace the existing styling architecture.
- Restore a deleted package without explicit approval.
- Introduce new runtime dependencies.
- Change domain logic or scientific calculations.
- Change formulation behavior.
- Perform broad color redesign.
- Change public exports.
- Delete tokens merely because they appear unused without verifying their consumers.
- Modify unrelated application files.

If an architectural decision requires owner approval, document it and stop that specific change.

---

### 4. Step 1 — Establish the Actual Source of Truth

Investigate the existing design-token architecture.

At minimum, inspect:

- `tokens/tokens.css`
- `tokens/Color.css`
- `styles/globals.css`
- `tokens/design-tokens.json`
- `DESIGN.md`
- All files importing or consuming these token definitions.
- Relevant package manifests and scripts.
- Historical references to `@vetwo/design-tokens`.

Do not assume that the JSON catalogue generates CSS or that CSS is generated from JSON.

Verify the actual runtime import chain.

Produce a source-of-truth map that clearly identifies:


| Layer                     | Responsibility                                   | Authoritative File |
| ------------------------- | ------------------------------------------------ | ------------------ |
| Runtime token definitions | Actual CSS variables consumed by the application | Verified path      |
| Theme definitions         | Light/dark values and overrides                  | Verified path      |
| Primitive tokens          | Raw foundational values                          | Verified path      |
| Semantic tokens           | Meaning-based application tokens                 | Verified path      |
| Component tokens          | Component-specific values, if present            | Verified path      |
| Declarative catalogue     | Token inventory and metadata                     | Verified path      |
| Documentation             | Human-readable design-system guidance            | Verified path      |


For every entry, explain whether it is authoritative, derived, descriptive, or deprecated.

Investigate the historical `@vetwo/design-tokens` package references.

Determine:

- Whether the package currently exists.
- Whether scripts still reference it.
- Whether documentation incorrectly describes it as active.
- Whether its historical responsibilities are now handled elsewhere.

Do not restore the package in this phase.

If restoring it appears beneficial, document the rationale and required owner decision.

**Acceptance criteria:**

- The runtime source of truth is proven through actual imports.
- No file is incorrectly described as authoritative.
- Historical package references are classified.
- The source-of-truth map is documented.

---

### 5. Step 2 — Build a Complete Token Inventory

Create a systematic inventory of all existing design tokens.

For each token, capture:

- Token name.
- Defined value.
- Definition file.
- Definition location.
- Token category.
- Theme availability.
- Direct usage count.
- Indirect usage, where discoverable.
- Whether it is actively consumed.
- Whether it is duplicated.
- Whether its naming is consistent.
- Whether its value is hard-coded elsewhere.
- Recommended action.

Classify tokens into:

1. Primitive tokens.
2. Semantic tokens.
3. Component-level tokens.
4. Theme-specific tokens.
5. Utility tokens.
6. Deprecated or obsolete tokens.
7. Unclassified tokens requiring investigation.

Do not infer semantic meaning solely from a token's name.

Inspect actual consumers before classifying.

For unused-token analysis, distinguish between:

- Definitely unused.
- Referenced indirectly.
- Used dynamically.
- Potentially used by external consumers.
- Unknown and requiring further investigation.

Do not delete tokens in ambiguous categories.

**Deliverable:**

A structured token inventory, preferably in a maintainable Markdown or JSON report consistent with the existing documentation architecture.

---

### 6. Step 3 — Audit Token Relationships

Inspect how tokens reference one another.

Identify:

- Primitive-to-semantic relationships.
- Semantic-to-component relationships.
- Theme overrides.
- Duplicate definitions.
- Circular references.
- Unnecessary aliases.
- Inconsistent fallback values.
- Direct raw values that bypass the token system.
- Tokens that have different meanings but identical names.
- Tokens with identical meanings but inconsistent names.

Create a dependency map.

For example:

`Primitive → Semantic → Component`

Use actual project tokens in the map.

Do not introduce artificial layers if the current architecture does not need them.

Document any exceptions.

**Acceptance criteria:**

- Token relationships are understandable.
- Circular references are identified.
- Invalid or confusing dependencies are documented.
- No existing consumer is broken.

---

### 7. Step 4 — Audit Light and Dark Theme Consistency

Inspect the current light and dark theme definitions.

Verify:

- Background and foreground relationships.
- Card and popover surfaces.
- Muted surfaces.
- Borders and separators.
- Input borders.
- Focus indicators.
- Destructive states.
- Primary and secondary actions.
- Disabled states.
- Selection states.
- Ring and outline tokens.
- Chart tokens, if present.

Pay particular attention to the previously identified issues:

- Focus token inconsistency.
- Radius drift.
- Input border contrast.
- Dark surface differentiation.
- Muted foreground readability.
- Inconsistent semantic mappings.

Treat previously reported token changes as the current baseline only after verifying the actual files.

Do not blindly reapply previous changes.

For each finding, record:

- Current value.
- Expected semantic role.
- Affected themes.
- Actual consumers.
- Severity.
- Proposed correction.
- Whether the correction is safe within this phase.

Do not make broad visual changes.

Only apply small, clearly justified corrections that are directly related to token correctness and governance.

If a correction could materially alter the UI, document it for owner review instead.

---

### 8. Step 5 — Establish Naming and Lifecycle Rules

Define explicit naming conventions.

The documentation must explain:

- How primitive tokens are named.
- How semantic tokens are named.
- How component tokens are named.
- How theme-specific tokens are represented.
- When aliases are appropriate.
- When a raw value is acceptable.
- When a token should be introduced.
- When an existing token should be reused.
- How token deprecation works.
- How token removal is approved.
- How breaking changes are documented.

Establish lifecycle states:

1. Active.
2. Deprecated.
3. Scheduled for removal.
4. Removed.

A token must not be removed simply because its direct usage count is zero.

Before removal, investigate indirect and external consumers.

Document a deprecation process that preserves compatibility where necessary.

---

### 9. Step 6 — Define a Validation Strategy

Investigate the existing scripts and tooling before introducing anything new.

Determine how to validate:

- Duplicate token definitions.
- Missing semantic references.
- Undefined CSS variables.
- Invalid token references.
- Naming violations.
- Theme coverage.
- Unused tokens.
- Documentation consistency.
- JSON structure and validity.

Prefer existing project tooling.

Do not introduce dependencies unless strictly necessary and explicitly justified.

If a lightweight custom validation script is appropriate, make it deterministic and testable.

It must:

- Produce actionable error messages.
- Exit non-zero when blocking violations exist.
- Distinguish warnings from errors.
- Avoid false positives for supported CSS patterns.
- Avoid modifying source files automatically.
- Be compatible with the project's established runtime and package-manager conventions.

Do not create a misleading validator that only checks JSON syntax while claiming to validate the entire token system.

If full validation is not feasible, explicitly document the supported and unsupported checks.

---

### 10. Step 7 — Synchronize Documentation

Update the existing documentation rather than creating competing sources of truth.

The documentation must explain:

1. The actual source of truth.
2. Token architecture and layers.
3. Token naming conventions.
4. Theme resolution.
5. Token relationships.
6. How to introduce new tokens.
7. How to modify existing tokens.
8. Deprecation and removal procedures.
9. Validation commands.
10. Known exceptions and limitations.

Correct stale references to deleted packages, scripts, or architecture.

Do not claim that automated generation or validation exists unless it is actually implemented and tested.

Where appropriate, include a compact architecture diagram using Mermaid.

Ensure that documentation agrees with the implementation.

---

### 11. Step 8 — Implement Only Approved Corrections

After completing the investigation and documenting findings:

1. Separate safe corrections from architectural decisions.
2. Apply only changes clearly within Phase A.
3. Preserve existing public token names unless a change is explicitly justified.
4. Preserve compatibility with existing consumers.
5. Do not rename large token groups.
6. Do not remove potentially externally consumed tokens.
7. Do not modify unrelated component styles.
8. Do not introduce a new design-system package.
9. Do not change theme implementation architecture.

If the implementation requires an owner decision, document the exact decision and leave the affected code unchanged.

---

### 12. Step 9 — Testing and Verification

Run all relevant existing checks.

At minimum, verify:

#### Token integrity

- All token files parse correctly.
- JSON remains valid.
- No duplicate definitions are introduced.
- No undefined references are introduced.
- Theme definitions remain valid.
- Existing CSS imports remain intact.

#### Consumer integrity

- Existing token consumers still resolve.
- No public token references are accidentally removed.
- No unrelated components are modified.
- Existing theme behavior remains intact.

#### Application checks

Run the relevant existing commands for:

- Formatting.
- Linting.
- TypeScript checks.
- UI unit tests.
- Production build.
- Existing token validation scripts.
- Any existing design-system checks.

Do not weaken or skip existing tests to make this phase pass.

If a command fails, determine whether it is:

- A new regression.
- A pre-existing baseline failure.
- An environment limitation.
- An unrelated repository issue.

Record the exact command and its result.

Do not report a check as passing if it was not executed.

Do not claim that a production build proves TypeScript correctness if the build configuration ignores TypeScript errors.

---

### 13. Step 10 — Final Audit

Before marking Phase A complete:

Review the complete diff.

Confirm:

- Changes are restricted to Phase A scope.
- No unrelated files were modified.
- No existing user work was overwritten.
- No unapproved dependency was added.
- No public API was changed.
- No token was removed without proper justification.
- Documentation matches the actual implementation.
- All validation results are recorded.

Run `git diff --check`.

Do not commit, push, merge, reset, stash, or switch branches.

---

### 14. Required Documentation Deliverables

Update the existing canonical documentation.

At minimum, produce:

#### A. Token Governance Documentation

Document the source of truth, architecture, naming, lifecycle, and contribution rules.

#### B. Token Inventory and Audit Report

Include the inventory, classifications, relationships, findings, and unresolved questions.

#### C. Phase A Completion Report

Create a report under the repository's established documentation location.

The report must include:

- Executive summary.
- Initial repository state.
- Files inspected.
- Source-of-truth decision.
- Token inventory summary.
- Audit findings by severity.
- Changes implemented.
- Changes intentionally deferred.
- Owner decisions required.
- Tests and exact commands.
- Pass/fail/blocked/not-run status.
- Known limitations.
- Remaining risks.
- Recommendation for Phase B.

#### D. AGENTS.md

Update the repository instructions if necessary to include the established token governance rules.

Do not duplicate large documentation sections inside AGENTS.md. Link to the canonical documentation.

#### E. ROADMAP.md

Update Phase A status and link to its completion report.

Do not mark Phase A complete if blocking acceptance criteria remain unresolved.

---

### 15. Required End-of-Phase Report

Your final response must use this structure:

# Phase A — Completion Report

## 1. Status

Choose exactly one:

- COMPLETE
- COMPLETE WITH CONDITIONS
- BLOCKED
- INCOMPLETE

## 2. Source of Truth

Explain the verified runtime source of truth and the responsibility of each related file.

## 3. Token Audit Summary

Provide actual counts:

- Total definitions.
- Primitive tokens.
- Semantic tokens.
- Component tokens.
- Theme-specific tokens.
- Unused tokens.
- Duplicate definitions.
- Invalid references.
- Unclassified tokens.

Use `Unknown` where a reliable count cannot be established.

## 4. Implemented Changes

List every significant change and its reason.

## 5. Deferred Changes

Explain what was intentionally left unchanged and why.

## 6. Verification Results

Use a table:


| Check | Command | Result | Notes |
| ----- | ------- | ------ | ----- |


## 7. Documentation

List every created or updated document.

## 8. Remaining Risks

List unresolved risks and their impact.

## 9. Owner Decisions

List decisions that require approval.

## 10. Phase B Readiness

Choose:

- READY
- READY WITH CONDITIONS
- NOT READY

Explain the reasoning.

Do not begin Phase B automatically.

---

### 16. Critical Execution Rules

- Follow the approved roadmap.
- Do not expand the scope.
- Do not invent architecture.
- Do not silently make owner-level decisions.
- Do not delete uncertain tokens.
- Do not modify scientific or domain logic.
- Do not change component behavior.
- Preserve existing user modifications.
- Keep all changes auditable.
- Document every important decision.
- Run actual tests and report actual results.
- Stop when a blocking issue requires approval.

**The goal is not to make the token system look cleaner temporarily. The goal is to establish a stable, understandable, maintainable, and verifiable foundation for all subsequent UI modernization phases.**