# Phase E — Accessibility Hardening & Automated Checks

## VeTwo Feed Formulation — UI Design System Modernization

### 1. Mission

Execute Phase E of the approved UI Design System Modernization Roadmap.

The objective is to establish a measurable, testable, and maintainable accessibility baseline across the application.

Accessibility must be treated as a core application quality requirement, not as a collection of isolated ARIA attributes or visual adjustments.

The application should provide predictable and understandable experiences for users who interact through:

- Keyboard navigation.
- Screen readers.
- Pointer devices.
- Touch devices.
- Browser zoom.
- Increased text size.
- High-contrast or forced-colors modes.
- Reduced-motion preferences.

The work must prioritize actual user interaction and semantic correctness.

The goal is to identify and resolve accessibility barriers, then introduce automated checks that prevent regressions.

**Do not claim complete WCAG conformance based only on automated tests.** Automated tools detect only a subset of accessibility problems.

---

### 2. Mandatory Preparation and Prerequisites

Before making any changes:

1. Read `AGENTS.md`.
2. Read the current `ROADMAP.md`.
3. Read the approved UI modernization roadmap.
4. Read the Phase A completion report.
5. Read the Phase A token governance documentation.
6. Read the Phase B completion report and primitive contract.
7. Read the Phase C theme architecture report.
8. Read the Phase D responsive tables and content-layout report.
9. Review unresolved findings and owner decisions.
10. Inspect the current Git status and diff.

Verify:

- Semantic token governance is established.
- Shared primitives have documented contracts.
- Theme architecture has one authority.
- Responsive table behavior preserves semantic structure.
- Existing accessibility findings from earlier phases are understood.

If an earlier phase is blocked in a way that affects accessibility, stop and report the dependency.

Preserve all existing user modifications.

---

### 3. Accessibility Standards and Evaluation Scope

Use the following as the target evaluation framework:

- WCAG 2.2 Level AA.
- WAI-ARIA Authoring Practices where relevant.
- Native HTML semantics.
- Existing framework accessibility recommendations.
- Relevant browser and assistive-technology behavior.

Do not claim formal certification or complete conformance without a comprehensive evaluation.

For every finding, record:

- WCAG criterion where applicable.
- Affected component or route.
- User impact.
- Severity.
- Reproduction steps.
- Proposed correction.
- Verification method.

Prioritize barriers that prevent users from completing important tasks.

---

### 4. Step 1 — Establish the Accessibility Baseline

Inspect the current accessibility architecture and tooling.

Investigate:

- Existing accessibility tests.
- Existing Playwright configuration.
- Existing axe integration, if any.
- Component unit tests.
- Form validation behavior.
- Focus-management utilities.
- Dialog and overlay implementations.
- Global focus styles.
- Skip links.
- Landmark structure.
- Heading hierarchy.
- Accessible naming conventions.
- Error-message relationships.
- Existing accessibility documentation.

Review previously identified strengths:

- Skip link.
- Semantic landmarks and H1.
- Labelled controls.
- ARIA error descriptions.
- Table semantics.
- Existing reduced-motion support.

Verify that these remain correct in the current implementation.

Review previously identified concerns:

- Focus-token consistency.
- Low-opacity text.
- Typography and readability.
- Form errors.
- Overlay focus behavior.
- Responsive table accessibility.
- Reduced-motion coverage.

Do not assume previous findings remain unchanged.

Produce an accessibility baseline report.

---

### 5. Step 2 — Audit Application Semantics

Inspect actual application routes and reusable components.

Evaluate:

#### Document structure

- One meaningful primary page heading.
- Logical heading hierarchy.
- Main landmark.
- Header and navigation landmarks.
- Appropriate complementary regions.
- Meaningful page titles.
- Correct language metadata.
- Appropriate direction metadata.

#### HTML semantics

- Native buttons for actions.
- Links for navigation.
- Correct form controls.
- Appropriate labels.
- Meaningful lists.
- Semantic tables.
- Correct use of sections and articles.
- No unnecessary ARIA roles.

#### Accessible naming

Verify that interactive controls have meaningful accessible names.

Pay particular attention to:

- Icon-only buttons.
- Search controls.
- Theme controls.
- Dialog triggers.
- Table actions.
- Form controls.
- Navigation controls.
- Expand/collapse controls.

Do not use generic labels such as "button", "click here", or meaningless icon descriptions.

Do not add redundant ARIA labels when a correct native label already exists.

---

### 6. Step 3 — Keyboard Navigation Audit

Test the complete application workflow using only a keyboard.

At minimum, inspect:

- Tab.
- Shift+Tab.
- Enter.
- Space.
- Escape.
- Arrow keys where applicable.
- Home and End where applicable.

Verify:

1. All interactive controls are reachable.
2. Focus order follows the visual and logical reading order.
3. Focus indicators are clearly visible.
4. Focus is not lost unexpectedly.
5. No keyboard traps exist.
6. Hidden controls are not accidentally focusable.
7. Disabled controls behave correctly.
8. Composite widgets implement expected keyboard behavior.
9. Dialogs manage focus correctly.
10. Focus returns to the appropriate trigger after closing overlays.

Test complete user workflows, not only isolated components.

Include representative workflows such as:

- Navigating between application sections.
- Editing form fields.
- Submitting forms.
- Handling validation errors.
- Opening and closing dialogs.
- Interacting with menus and tabs.
- Inspecting formulation results.
- Navigating responsive tables.

Record exact reproduction steps for failures.

---

### 7. Step 4 — Focus Management and Visibility

Audit all focus-related styles and behavior.

Inspect:

- `:focus`.
- `:focus-visible`.
- Focus tokens.
- Outline styles.
- Outline offsets.
- Focus clipping.
- Scroll containers.
- Sticky elements.
- Dialog focus.
- Popover focus.
- Menu focus.
- Form error focus.

Verify that:

- Keyboard focus is visible.
- Focus is distinguishable from hover.
- Focus indicators have sufficient contrast.
- Focus is not clipped by containers.
- Focus is not hidden behind sticky content.
- Focus remains predictable after validation.
- Focus is restored after overlays close.

Use the token system established in Phase A.

Do not introduce arbitrary raw focus colors without justification.

Ensure the focus treatment remains usable in both light and dark themes.

---

### 8. Step 5 — Form Accessibility

Perform a comprehensive audit of all important forms.

Inspect:

- Labels.
- Required indicators.
- Input descriptions.
- Validation errors.
- Error summaries.
- Help text.
- Field grouping.
- Radio groups.
- Checkboxes.
- Select controls.
- Numeric inputs.
- Units and measurement fields.
- Submit buttons.
- Loading states.

Verify:

1. Every control has an accessible name.
2. Required fields are communicated.
3. Error messages identify the affected field.
4. Errors are associated with their controls.
5. Error information is not communicated by color alone.
6. Invalid input remains understandable.
7. Validation feedback is announced appropriately.
8. Users can identify how to correct an error.
9. Form submission does not unexpectedly lose entered values.
10. Keyboard users can reach and understand all validation messages.

For dynamically updated forms, investigate appropriate live-region usage.

Do not add `aria-live` indiscriminately.

Do not modify scientific or domain-specific validation rules.

Only improve how existing validation results are communicated.

---

### 9. Step 6 — Dialogs, Menus, and Composite Widgets

Audit every interactive overlay and composite widget.

Inspect:

- Dialog.
- Alert dialog.
- Popover.
- Tooltip.
- Dropdown menu.
- Select.
- Combobox.
- Command interface.
- Tabs.
- Expandable sections.
- Other interactive composite widgets.

Verify:

#### Dialogs

- Accessible name.
- Appropriate role.
- Initial focus.
- Focus containment where required.
- Escape behavior.
- Close control.
- Focus restoration.
- Background interaction handling.

#### Menus

- Trigger relationship.
- Keyboard activation.
- Arrow-key navigation.
- Escape behavior.
- Focus behavior.
- Accessible item names.

#### Tabs

- Tablist semantics.
- Tab relationships.
- Selected state.
- Keyboard navigation.
- Correct associated panels.

#### Tooltips

- Meaningful trigger context.
- Keyboard accessibility.
- Appropriate dismissal.
- No essential information available only through hover.

Use WAI-ARIA patterns only where they match the actual widget behavior.

Prefer native HTML elements when they provide the required interaction semantics.

Do not add ARIA roles that conflict with native semantics.

---

### 10. Step 7 — Color Contrast and Non-Color Communication

Evaluate actual rendered colors using the approved semantic tokens.

Target WCAG 2.2 AA requirements, including:

- Normal text contrast: at least 4.5:1.
- Large text contrast: at least 3:1.
- Relevant non-text interface components and graphical indicators: at least 3:1 against adjacent colors.

Evaluate:

- Body text.
- Secondary text.
- Muted text.
- Disabled text where applicable.
- Links.
- Buttons.
- Input borders.
- Focus indicators.
- Error states.
- Success states.
- Warning states.
- Selected states.
- Table separators.
- Icons.
- Charts and meaningful graphical content.

Do not assume every disabled control has the same WCAG contrast obligation as an enabled control; record applicable exceptions accurately.

Verify that meaning is not communicated by color alone.

Examples:

- Errors need textual identification.
- Success states need understandable labels or indicators.
- Selected states need semantic exposure.
- Charts need accessible explanations or equivalent data.

Use the Phase A token definitions.

If a contrast issue requires changing a token, document the affected consumers and avoid unexpected palette-wide changes.

Do not lower contrast to preserve a purely decorative appearance.

---

### 11. Step 8 — Screen Reader and Assistive Technology Review

Evaluate the accessible information exposed by important application workflows.

Inspect:

- Page titles.
- Landmarks.
- Heading navigation.
- Form labels.
- Form errors.
- Dynamic status messages.
- Dialog names.
- Menu items.
- Table headers.
- Table captions.
- Loading and empty states.
- Navigation state.
- Theme preference controls.

Where available, perform manual checks using at least one supported screen reader and browser combination.

If screen-reader testing cannot be performed in the environment:

- Document the limitation.
- Identify the combinations not tested.
- Provide a reproducible manual test procedure.
- Do not claim that screen-reader behavior is verified.

Avoid unnecessary ARIA live regions that produce excessive announcements.

Dynamic announcements should be meaningful, timely, and non-repetitive.

---

### 12. Step 9 — Browser Zoom, Text Scaling, and Reflow

Inspect the application under:

- 100% browser zoom.
- 200% browser zoom.
- 400% browser zoom where practical.
- Increased text size.
- Narrow viewport conditions.

Verify:

- Text remains readable.
- Content does not overlap.
- Controls remain usable.
- Navigation remains accessible.
- Important information is not clipped.
- Responsive layouts preserve functionality.
- Tables retain the responsive behavior established in Phase D.

Distinguish between:

- Genuine accessibility failures.
- Expected horizontal scrolling for complex data tables.
- Browser-specific rendering differences.

Do not break scientific comparison tables merely to eliminate all horizontal scrolling.

Preserve the appropriate responsive strategy established in Phase D.

---

### 13. Step 10 — Forced Colors and High Contrast

Evaluate the application under supported forced-colors or high-contrast modes.

Inspect:

- Text.
- Borders.
- Inputs.
- Buttons.
- Focus indicators.
- Icons.
- Selected controls.
- Error states.
- Dialog boundaries.
- Charts and graphical indicators.

Verify that essential visual information remains available.

Use system colors where appropriate.

Avoid unnecessary `forced-color-adjust: none`.

If a custom component requires special handling, document why and test it.

Do not treat ordinary dark mode as a replacement for forced-colors support.

---

### 14. Step 11 — Introduce Automated Accessibility Checks

Inspect the existing testing infrastructure before choosing an implementation.

Prefer the current Playwright and component-testing setup.

If axe integration already exists, extend it rather than creating a competing setup.

If an additional package is necessary:

1. Verify compatibility with the existing toolchain.
2. Justify the dependency.
3. Inspect maintenance status and security considerations.
4. Avoid introducing redundant testing packages.
5. Document the dependency and its purpose.

Automated checks should cover:

#### Route-level checks

- Critical application routes.
- Authentication-related surfaces where accessible.
- Form pages.
- Data-heavy pages.
- Dialog and overlay states.
- Relevant empty and error states.

#### Component-level checks

- Form primitives.
- Buttons.
- Dialogs.
- Menus.
- Tabs.
- Tables.
- Shared layout components.

#### Theme coverage

- Light theme.
- Dark theme.

#### Relevant states

- Default.
- Invalid.
- Disabled.
- Open.
- Selected.
- Loading.

Do not assume that one scan of a page covers all its interactive states.

---

### 15. Step 12 — Automated Test Design and Quality

Create a stable accessibility test suite.

Tests must:

- Use representative application content.
- Test real component states.
- Avoid indiscriminate suppression of findings.
- Produce actionable failure output.
- Distinguish violations from incomplete coverage.
- Avoid depending on unstable timing.
- Avoid duplicate scans without a clear purpose.

For each violation, capture:

- Rule identifier.
- Impact level.
- Element or selector.
- Description.
- Affected route or component.
- Suggested remediation.

Use the following severity categories:

- Critical.
- Serious.
- Moderate.
- Minor.

Do not automatically suppress violations because they are inconvenient.

If a known exception is genuinely necessary:

- Document its reason.
- Limit its scope.
- Identify the affected element.
- Explain the user impact.
- Define whether remediation is planned.

Do not suppress entire accessibility rules globally to obtain a green test result.

---

### 16. Step 13 — CI and Regression Prevention

Evaluate the existing CI workflow.

Determine how accessibility checks should run without unnecessarily slowing unrelated tasks.

Implement the smallest reliable integration.

The CI behavior must:

- Run the intended accessibility test suite.
- Fail on newly introduced blocking violations.
- Produce readable output.
- Preserve useful failure details.
- Avoid hiding test errors.
- Document known baseline exceptions.
- Avoid treating skipped tests as passed.

If the repository has no appropriate CI integration, propose the smallest compatible addition.

Do not restructure unrelated CI workflows.

If introducing a baseline mechanism, ensure it does not silently permit new violations.

Prefer eliminating existing violations rather than establishing a permanent large exception list.

---

### 17. Step 14 — Accessibility Documentation

Create or update the canonical accessibility documentation.

Document:

1. Accessibility target and scope.
2. Semantic HTML conventions.
3. Accessible naming requirements.
4. Keyboard interaction requirements.
5. Focus visibility and management.
6. Form error conventions.
7. Dialog and menu behavior.
8. Color contrast requirements.
9. Screen-reader announcement rules.
10. Table accessibility requirements.
11. Reduced-motion considerations.
12. Automated testing commands.
13. CI integration.
14. Known limitations.
15. Manual verification procedures.
16. How to report and prioritize accessibility findings.

Include a practical checklist for future component and page development.

Do not claim complete WCAG 2.2 AA conformance unless the evidence supports that claim.

---

### 18. Step 15 — Manual Accessibility Verification

Create a manual verification checklist covering:

- Keyboard-only navigation.
- Focus visibility.
- Form error recovery.
- Dialog interaction.
- Menu interaction.
- Table navigation.
- Screen-reader announcements.
- Browser zoom.
- Text scaling.
- Forced colors.
- Light and dark themes.

Perform the checks that are actually possible.

Record:

- Environment.
- Browser.
- Assistive technology.
- Route.
- Test procedure.
- Result.
- Known limitation.

Clearly distinguish:

- Manually verified.
- Automatically verified.
- Not verified.
- Blocked by environment.

Do not infer successful manual testing from automated test results.

---

### 19. Step 16 — Regression and Functional Integrity

After accessibility changes, verify that:

- Existing interactions still work.
- Form submission remains correct.
- Existing validation behavior remains unchanged.
- Dialog actions remain correct.
- Menus retain their functionality.
- Table interactions remain correct.
- Theme switching remains correct.
- Responsive behavior remains intact.
- Scientific and formulation logic remains untouched.

Accessibility improvements must not introduce functional regressions.

Do not change domain validation rules or scientific behavior.

---

### 20. Step 17 — Verification Gates

Run all relevant existing checks.

At minimum:

- Formatting.
- Linting.
- TypeScript checks.
- UI unit tests.
- Component tests.
- Accessibility tests.
- Playwright tests.
- Token validation.
- Production build.
- `git diff --check`.

Verify:

- No new critical or serious accessibility violations remain in the tested scope.
- Known exceptions are documented and justified.
- Keyboard workflows are usable.
- Focus indicators remain visible.
- Forms expose meaningful errors.
- Dialogs and menus behave correctly.
- Table semantics remain intact.
- Theme and responsive behavior remain correct.
- No domain logic changed.

Classify failures as:

- New regression.
- Pre-existing baseline failure.
- Environment limitation.
- Unrelated repository issue.

Record exact commands and results.

Do not hide failures or claim unexecuted tests passed.

---

### 21. Step 18 — Final Diff and Scope Audit

Before completing:

1. Review the full Git diff.
2. Verify every accessibility change is justified.
3. Review all test suppressions and exceptions.
4. Verify CI changes.
5. Verify documentation accuracy.
6. Verify Phase A token governance.
7. Verify Phase B primitive contracts.
8. Verify Phase C theme behavior.
9. Verify Phase D responsive behavior.
10. Run `git diff --check`.
11. Confirm unrelated user changes remain untouched.

Do not commit, push, merge, reset, stash, or switch branches.

---

### 22. Required Deliverables

Create a Phase E completion report under the established documentation location.

#### A. Accessibility Baseline Report

Document the initial findings and their severity.

#### B. Accessibility Remediation Report

For every significant correction, include:

- Original issue.
- Affected route or component.
- User impact.
- Implementation.
- Verification.

#### C. Automated Accessibility Test Suite

Document:

- Test entry points.
- Covered routes.
- Covered components.
- Theme coverage.
- State coverage.
- Rules checked.
- Known exceptions.

#### D. CI Integration Report

Explain:

- Where accessibility checks run.
- Failure conditions.
- Output format.
- Baseline exceptions, if any.

#### E. Manual Verification Checklist

Record actual results and unverified scenarios.

#### F. Phase E Completion Report

Include:

- Executive summary.
- Prerequisite verification.
- Initial baseline.
- Findings by severity.
- Corrections implemented.
- Automated test coverage.
- Manual verification.
- CI integration.
- Known limitations.
- Remaining risks.
- Owner decisions.
- Phase F readiness.

Update:

- `AGENTS.md` with concise accessibility rules and links.
- `ROADMAP.md` with accurate Phase E status and report link.

Do not duplicate the entire report inside `AGENTS.md`.

---

### 23. Final Report Format

# Phase E — Accessibility Hardening & Automated Checks

## 1. Status

Choose:

- COMPLETE
- COMPLETE WITH CONDITIONS
- BLOCKED
- INCOMPLETE

## 2. Prerequisite Verification

Explain Phase A, B, C, and D readiness.

## 3. Accessibility Baseline

Provide actual findings:


| Severity | Initial Findings | Resolved | Remaining |
| -------- | ---------------- | -------- | --------- |


Do not invent counts.

## 4. Implemented Corrections

List the significant changes and their user impact.

## 5. Keyboard and Focus Results

Explain actual workflows tested.

## 6. Forms and Overlays

Summarize accessible naming, validation, focus, and interaction results.

## 7. Contrast and Visual Accessibility

Report actual contrast findings and applicable exceptions.

## 8. Automated Test Coverage

List routes, components, themes, and states covered.

## 9. CI Integration

Explain where tests run and what causes failure.

## 10. Manual Verification

Use:


| Test | Environment | Result | Notes |
| ---- | ----------- | ------ | ----- |


## 11. Verification Results

Use:


| Check | Exact Command | Result | Notes |
| ----- | ------------- | ------ | ----- |


Allowed results:

- PASS
- FAIL
- BLOCKED
- NOT RUN

## 12. Documentation

List all created and modified documents.

## 13. Remaining Violations and Risks

List unresolved findings and explain their impact.

## 14. Owner Decisions

List decisions requiring approval.

## 15. Phase F Readiness

Choose:

- READY
- READY WITH CONDITIONS
- NOT READY

Explain the reasoning.

---

### 24. Critical Execution Rules

- Prioritize real accessibility barriers.
- Follow WCAG 2.2 AA as the target evaluation standard.
- Prefer native HTML semantics.
- Do not add unnecessary ARIA.
- Preserve Phase A token governance.
- Preserve Phase B primitive contracts.
- Preserve Phase C theme architecture.
- Preserve Phase D responsive table behavior.
- Do not change scientific or domain logic.
- Do not modify validation semantics.
- Do not weaken tests.
- Do not globally suppress accessibility violations.
- Do not claim screen-reader verification without performing it.
- Do not claim full WCAG conformance from automated scans.
- Preserve existing user modifications.
- Document all exceptions and limitations.
- Stop when an owner decision is required.
- Do not begin Phase F automatically.

**The expected result is a more accessible application with verified keyboard and interaction behavior, meaningful assistive-technology support, a measurable automated accessibility baseline, and regression checks integrated into the existing development workflow.**