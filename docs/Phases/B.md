# Phase B — Component Primitive Normalization

## VeTwo Feed Formulation — UI Design System Modernization

### 1. Mission

Execute Phase B of the approved UI Design System Modernization Roadmap.

The objective is to establish a consistent, reusable, accessible, and maintainable foundation for the application's UI primitives.

Phase A established the token governance foundation. This phase must use that foundation to audit and normalize the existing component primitives.

The goal is not to redesign the entire application or replace its component architecture.

The goal is to ensure that foundational components:

- Use the approved semantic design tokens.
- Have consistent visual behavior.
- Expose predictable interaction states.
- Preserve their existing public APIs.
- Support keyboard and assistive-technology interaction.
- Behave consistently across light and dark themes.
- Remain responsive.
- Are documented and tested.

Treat this as a controlled component-system normalization phase.

---

### 2. Mandatory Preparation and Prerequisites

Before making any changes:

1. Read `AGENTS.md`.
2. Read the current `ROADMAP.md`.
3. Read the approved UI modernization roadmap.
4. Read the Phase A completion report.
5. Read the token governance documentation created or updated in Phase A.
6. Read the token inventory and audit report.
7. Review all unresolved Phase A findings and owner decisions.
8. Inspect the current Git status and diff.

Verify that Phase A established:

- A documented runtime token source of truth.
- Clear token classification and naming rules.
- Reliable light/dark semantic token definitions.
- A documented token validation strategy.
- A clear policy for token additions and deprecations.

If a prerequisite is missing or unresolved, do not invent a replacement architecture.

Report the blocker and stop the affected implementation.

Before editing, record the current baseline and identify unrelated user changes. Preserve them.

---

### 3. Scope

#### In scope

Audit and normalize existing foundational UI primitives, including applicable components such as:

- Button.
- Input.
- Textarea.
- Label.
- Checkbox.
- Radio group.
- Switch.
- Select.
- Combobox or command-based selection.
- Form controls.
- Card.
- Badge.
- Separator.
- Alert.
- Alert dialog.
- Dialog.
- Popover.
- Tooltip.
- Dropdown menu.
- Tabs.
- Skeleton.
- Progress.
- Avatar.
- Table primitives.
- Other existing reusable primitives discovered during the audit.

The list is an investigation scope, not an instruction to create components that do not exist.

Also include:

- Shared component styling.
- Variant definitions.
- State handling.
- Accessibility attributes.
- Component-level token usage.
- Component documentation.
- Relevant component tests.

#### Out of scope

Do not:

- Redesign application pages.
- Rebuild the theme architecture.
- Change scientific or formulation logic.
- Change domain-specific validation.
- Change public component APIs without explicit approval.
- Replace the component library.
- Introduce a new UI framework.
- Perform broad layout redesign.
- Rewrite all application components.
- Modify responsive table architecture beyond primitive-level correctness.
- Introduce unnecessary dependencies.
- Modify unrelated application features.

If an existing primitive is tightly coupled to application-specific behavior, preserve that behavior and document the coupling.

---

### 4. Step 1 — Component Inventory and Architecture Audit

Inspect the actual component structure.

Identify:

- Shared primitive components.
- Application-specific components.
- Wrapper components.
- Components imported directly from third-party libraries.
- Duplicated implementations.
- Components with overlapping responsibilities.
- Components that bypass shared primitives.
- Components with inconsistent styling.
- Components with missing or incomplete state support.

For each component, record:


| Field         | Description                              |
| ------------- | ---------------------------------------- |
| Component     | Actual component name                    |
| Location      | Source file                              |
| Category      | Primitive, wrapper, application-specific |
| Dependencies  | Internal and external dependencies       |
| Public API    | Existing props and variants              |
| Token usage   | Semantic and component tokens            |
| States        | Supported interaction states             |
| Accessibility | Existing semantics and attributes        |
| Tests         | Existing test coverage                   |
| Findings      | Issues discovered                        |
| Action        | Keep, normalize, document, or defer      |


Do not assume that components with similar names are interchangeable.

Inspect their actual implementations and consumers.

Create a dependency map for shared primitives and their wrappers.

Identify the safest normalization boundaries.

**Deliverable:** A component inventory and normalization plan.

---

### 5. Step 2 — Define the Primitive Contract

Using the token governance rules from Phase A, define the expected contract for foundational components.

The contract must cover:

#### Visual consistency

- Typography.
- Spacing.
- Border widths.
- Border radii.
- Surface colors.
- Foreground colors.
- Focus indicators.
- Disabled appearance.
- Hover and active appearance.
- Error and destructive states.

#### Behavioral consistency

- Keyboard interaction.
- Pointer interaction.
- Focus management.
- Disabled behavior.
- Loading behavior, where applicable.
- Selection behavior.
- Controlled and uncontrolled behavior.
- Form integration.
- Validation feedback.

#### API consistency

- Prop naming.
- Variant naming.
- Size naming.
- Native HTML attribute forwarding.
- Ref forwarding where supported by the existing architecture.
- Composition patterns.
- Accessibility-related props.

Do not introduce a new universal API merely for aesthetic consistency.

Preserve existing component contracts unless an incompatibility is explicitly approved.

Document exceptions when different primitive categories legitimately require different contracts.

---

### 6. Step 3 — Normalize Component Token Usage

Inspect every in-scope primitive for raw visual values.

Identify:

- Hard-coded colors.
- Hard-coded border values.
- Hard-coded radii.
- Hard-coded focus styles.
- Hard-coded disabled colors.
- Inconsistent shadows.
- Inconsistent typography.
- Unnecessary inline styles.
- Duplicated Tailwind class combinations.

Replace raw values only when a semantically appropriate approved token exists.

If no suitable token exists:

1. Check whether an existing token can represent the intended meaning.
2. Avoid assigning unrelated tokens simply to eliminate raw values.
3. Propose a new semantic or component token only when justified.
4. Follow Phase A token governance.
5. Document the reason for the addition.

Do not add tokens for isolated values without evaluating reuse and semantic meaning.

Do not perform a repository-wide hard-coded color cleanup. That belongs to a later phase.

---

### 7. Step 4 — Normalize Interaction States

Create a state matrix for each applicable primitive.

At minimum, inspect:


| State         | Expected behavior                              |
| ------------- | ---------------------------------------------- |
| Default       | Correct baseline appearance                    |
| Hover         | Clear pointer feedback                         |
| Focus-visible | Visible keyboard focus                         |
| Active        | Appropriate pressed state                      |
| Disabled      | Non-interactive and clearly distinguishable    |
| Invalid       | Clear error state where applicable             |
| Loading       | Clear pending state where supported            |
| Selected      | Consistent selected appearance                 |
| Read-only     | Correct non-editable behavior where applicable |


Not every component supports every state.

Document `Not Applicable` rather than inventing meaningless states.

For interactive controls, verify that:

- Disabled controls cannot trigger actions.
- Focus indicators remain visible.
- Invalid states are not communicated by color alone.
- Loading states do not create duplicate actions.
- Selected states are semantically exposed.
- Hover styles do not replace keyboard focus styles.

Preserve native browser behavior when it provides better accessibility or reliability.

---

### 8. Step 5 — Normalize Individual Primitive Categories

Work in controlled groups rather than modifying every primitive simultaneously.

#### Group A — Form primitives

Review:

- Button.
- Input.
- Textarea.
- Label.
- Checkbox.
- Radio group.
- Switch.
- Select.
- Combobox.
- Form field wrappers.

Verify:

- Label association.
- Required-state communication.
- Error descriptions.
- Native attribute forwarding.
- Keyboard behavior.
- Controlled/uncontrolled operation.
- Disabled and read-only behavior.
- Consistent dimensions and spacing.

Do not alter domain validation rules or scientific constraints.

#### Group B — Surface primitives

Review:

- Card.
- Alert.
- Badge.
- Separator.
- Skeleton.
- Progress.
- Avatar.

Verify:

- Consistent surfaces.
- Semantic color usage.
- Appropriate contrast.
- Consistent borders and radii.
- Meaningful semantic markup.

#### Group C — Overlay and navigation primitives

Review:

- Dialog.
- Alert dialog.
- Popover.
- Tooltip.
- Dropdown menu.
- Tabs.
- Command interfaces.

Verify:

- Focus entry and restoration.
- Escape behavior.
- Appropriate dismissal behavior.
- Keyboard navigation.
- Accessible naming.
- Correct trigger relationships.
- Appropriate portal behavior.
- No unexpected focus loss.

Do not replace overlay libraries or interaction implementations without explicit architectural justification.

#### Group D — Data display primitives

Review:

- Table primitives.
- Shared data-display components.
- Loading and empty-state primitives.

Focus only on primitive correctness and consistency.

Do not redesign application-specific table layouts in this phase. Responsive table strategies belong to Phase D.

---

### 9. Step 6 — Preserve Existing Component Compatibility

Before changing a component, inspect all its consumers.

Search for:

- Imports.
- Prop usage.
- Variant usage.
- Custom class overrides.
- Native attributes.
- Ref usage.
- Event handlers.
- Composition patterns.
- Form integrations.

For every normalized primitive:

1. Preserve existing exports.
2. Preserve existing prop names.
3. Preserve existing default behavior.
4. Preserve existing variants.
5. Preserve custom class composition.
6. Preserve native attributes.
7. Preserve event behavior.
8. Preserve ref behavior where currently supported.

If a breaking change appears necessary:

- Do not implement it silently.
- Document the affected consumers.
- Explain why compatibility cannot be preserved.
- Provide a migration proposal.
- Request owner approval.

A visual normalization must not unexpectedly break application functionality.

---

### 10. Step 7 — Accessibility Baseline

Perform a focused accessibility audit of every modified primitive.

Check:

#### Semantics

- Appropriate HTML elements.
- Accessible names.
- Label associations.
- Correct roles.
- Correct state attributes.
- Error descriptions.
- Required-state communication.

#### Keyboard

- Tab navigation.
- Shift+Tab navigation.
- Enter and Space activation where appropriate.
- Arrow-key behavior for composite widgets.
- Escape behavior for overlays.
- Focus restoration.

#### Focus

- Visible focus indicators.
- No accidental focus removal.
- No inaccessible hidden controls.
- Predictable focus order.

#### Screen-reader support

- Meaningful accessible names.
- State announcements.
- Error announcements.
- Loading announcements where appropriate.
- Correct relationships between triggers and controlled content.

Do not add ARIA attributes unnecessarily.

Prefer native semantics.

Do not claim screen-reader verification unless it was actually performed.

---

### 11. Step 8 — Build a Component State Test Matrix

Create or improve tests for the modified primitives.

Use the existing testing stack.

Do not introduce another testing framework.

Tests must cover relevant combinations of:

- Component.
- Variant.
- Size.
- Theme.
- Interaction state.
- Keyboard behavior.
- Accessibility behavior.
- Form integration.
- API compatibility.

At minimum, test:

#### Form controls

- Rendering.
- Label association.
- User interaction.
- Controlled state.
- Uncontrolled state.
- Disabled behavior.
- Invalid state.
- Error descriptions.
- Keyboard interaction.

#### Buttons

- All existing variants.
- All existing sizes.
- Disabled behavior.
- Loading behavior where applicable.
- Keyboard activation.
- Native attribute forwarding.

#### Overlays

- Open and close behavior.
- Escape behavior.
- Focus entry.
- Focus restoration.
- Accessible naming.
- Keyboard navigation.

#### Surface primitives

- Correct semantic classes.
- Variant rendering.
- Content rendering.
- Theme token usage.

#### Compatibility

- Existing imports.
- Existing public exports.
- Existing props.
- Existing custom class overrides.
- Existing application consumers.

Avoid tests that only inspect implementation details without validating user-visible behavior.

Do not weaken existing assertions.

---

### 12. Step 9 — Visual Verification

Use the existing application and test infrastructure.

Verify representative primitives in:

- Light theme.
- Dark theme.
- Default state.
- Hover state.
- Keyboard focus state.
- Disabled state.
- Invalid state, where applicable.

Check at representative viewport sizes.

Look for:

- Inconsistent control heights.
- Misaligned icons.
- Text clipping.
- Unexpected overflow.
- Inconsistent borders.
- Inconsistent corner radii.
- Broken focus outlines.
- Incorrect dark-theme surfaces.
- Unintended layout changes.

If browser automation or screenshots are available, use them.

Record the actual routes, components, and viewports inspected.

Do not claim a visual regression test passed when only unit tests were run.

Do not introduce screenshot snapshots without understanding the existing snapshot strategy.

---

### 13. Step 10 — Documentation

Update the existing design-system documentation.

Document:

1. The primitive architecture.
2. Shared primitive contracts.
3. Component variants and sizes.
4. Interaction-state conventions.
5. Semantic token usage.
6. Accessibility expectations.
7. Component API compatibility rules.
8. How to introduce a new primitive.
9. How to extend an existing primitive.
10. How to test a primitive.
11. Known exceptions.

Where practical, provide usage examples based on actual components and APIs.

Do not document hypothetical props or variants that do not exist.

Avoid creating a second competing component catalogue.

---

### 14. Step 11 — Verification Gates

Run all relevant existing checks.

At minimum:

- Formatting.
- Linting.
- TypeScript checks.
- UI unit tests.
- Component-specific tests.
- Production build.
- Token validation from Phase A.
- Existing accessibility checks.
- `git diff --check`.

Verify that:

- No public component API was unintentionally changed.
- No component export disappeared.
- No unrelated application files were modified.
- No token governance rule was violated.
- No new dependency was introduced without approval.
- No test was weakened.
- No domain logic changed.

If a check fails, classify it as:

- New regression.
- Pre-existing baseline failure.
- Environment limitation.
- Unrelated issue.

Record the exact command, result, and relevant error summary.

Do not hide failures.

Do not treat a successful build as proof of TypeScript correctness if the build configuration ignores TypeScript errors.

---

### 15. Step 12 — Final Diff and Scope Audit

Before completing the phase:

1. Review all modified files.
2. Review all added files.
3. Review deleted files.
4. Inspect the complete Git diff.
5. Verify the changes are limited to Phase B.
6. Confirm all Phase A governance rules are respected.
7. Run `git diff --check`.
8. Confirm existing user changes remain untouched.

Do not:

- Commit.
- Push.
- Merge.
- Reset.
- Stash.
- Switch branches.

The user must retain control of Git operations.

---

### 16. Required Deliverables

Create a Phase B report under the established documentation location.

The report must include:

#### A. Component Inventory

A complete inventory of the inspected primitives and their current status.

#### B. Primitive Contract

Documented rules for component APIs, variants, states, semantics, and token usage.

#### C. Normalization Report

For each modified primitive, explain:

- Previous behavior.
- Problem identified.
- Change implemented.
- Compatibility impact.
- Tests added or updated.

#### D. Accessibility Findings

Document findings, corrections, and unverified areas.

#### E. Test Matrix

List tested components, states, themes, and interaction cases.

#### F. Deferred Work

Identify issues belonging to later phases.

#### G. Phase B Completion Report

Include:

- Executive summary.
- Baseline repository state.
- Phase A prerequisite status.
- Files inspected.
- Components audited.
- Components modified.
- Components intentionally unchanged.
- API compatibility results.
- Accessibility results.
- Test results.
- Visual verification results.
- Known limitations.
- Remaining risks.
- Owner decisions.
- Phase C readiness.

Update:

- `AGENTS.md` with concise component-system rules and links.
- `ROADMAP.md` with accurate Phase B status and report links.

Do not duplicate the entire report inside `AGENTS.md`.

---

### 17. Final Report Format

Return the final report using this exact structure:

# Phase B — Component Primitive Normalization

## 1. Status

Choose one:

- COMPLETE
- COMPLETE WITH CONDITIONS
- BLOCKED
- INCOMPLETE

## 2. Phase A Prerequisite Verification

Explain whether Phase A requirements were satisfied.

## 3. Component Audit Summary

Include actual counts:

- Components discovered.
- Components audited.
- Components normalized.
- Components unchanged.
- Components deferred.
- Components with accessibility findings.
- Components with API compatibility risks.

## 4. Implemented Changes

List each important change and its rationale.

## 5. API Compatibility

Explain whether existing public APIs and consumers were preserved.

## 6. Accessibility Results

Summarize actual findings and verification coverage.

## 7. Testing and Verification

Use:


| Check | Exact Command | Result | Notes |
| ----- | ------------- | ------ | ----- |


Use only:

- PASS
- FAIL
- BLOCKED
- NOT RUN

## 8. Visual Verification

List actual routes, components, themes, and viewports inspected.

Explicitly identify anything not visually verified.

## 9. Documentation Updated

List all created and modified documentation.

## 10. Deferred Work and Risks

Explain what remains and why.

## 11. Owner Decisions

List any decisions requiring approval.

## 12. Phase C Readiness

Choose:

- READY
- READY WITH CONDITIONS
- NOT READY

Explain the reasoning.

---

### 18. Critical Execution Rules

- Follow the approved roadmap.
- Follow Phase A token governance.
- Normalize existing primitives; do not invent a new component system.
- Preserve public APIs.
- Preserve existing application behavior.
- Do not modify scientific or domain logic.
- Do not redesign application pages.
- Do not introduce unnecessary dependencies.
- Do not weaken tests.
- Do not hide pre-existing failures.
- Preserve user changes.
- Document all exceptions.
- Stop when an owner decision is required.
- Do not begin Phase C automatically.

**The expected result is a coherent and dependable primitive layer that future theme, responsive-layout, and accessibility work can build upon without introducing inconsistent components or breaking existing consumers.**