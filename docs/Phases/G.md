# Phase G — Hard-coded Colours, Surface Cleanup & Final Governance Audit

## 1. Mission

Execute the final phase of the UI Design System Modernization Roadmap.

The objective is to perform a comprehensive audit of the application's visual styling, hard-coded colors, surface definitions, design-token adoption, component consistency, and design-system governance.

This phase must consolidate the work completed during Phases A–F into a coherent, maintainable, documented, and verifiable design system.

The final result must establish a clear and enforceable relationship between:

1. Primitive design tokens.
2. Semantic design tokens.
3. Component-level tokens, where justified.
4. Global design-system styles.
5. Shared UI primitives.
6. Application-specific components.
7. Theme implementations.
8. Documentation and validation rules.

This is the final governance and cleanup phase, NOT a redesign.

Do not introduce new visual concepts or modify application functionality.

The goal is to eliminate accidental styling inconsistencies while preserving intentional exceptions.

---

# 2. Mandatory Preparation

Before modifying anything:

1. Read `AGENTS.md`.
2. Read `ROADMAP.md`.
3. Read the complete UI Design System Modernization Roadmap.
4. Read all Phase A–F reports.
5. Read all relevant design-system documentation and decision records.
6. Review the current Git state:
   - `git status --short`
   - `git diff`
   - `git diff --cached`
7. Identify all pre-existing user changes.
8. Inspect the actual current implementation of:
   - Design tokens.
   - Token validation.
   - Global CSS.
   - Theme configuration.
   - Shared UI primitives.
   - Application-level components.
   - Surface and elevation styles.
   - Typography.
   - Motion.
   - Media.
   - RTL/LTR handling.
   - Accessibility checks.
   - Responsive layouts.

Do not rely exclusively on previous reports. Verify the current source files and implementation.

### Readiness gate

Review the completion status of Phases A–F.

If any previous phase is:

- BLOCKED.
- INCOMPLETE.
- COMPLETE WITH CONDITIONS.

Record its unresolved items and determine whether they affect Phase G.

Do not silently mark unresolved work as complete.

Only address issues that are within this phase's scope and can be safely resolved without violating previous architectural decisions.

If a missing prerequisite prevents a reliable final audit, document it and mark the final phase accordingly.

---

# 3. Scope A — Comprehensive Hard-coded Color Audit

## 3.1 Repository-wide inventory

Search the actual application source for hard-coded visual color values.

Inspect at least:

- Hexadecimal colors.
- RGB and RGBA.
- HSL and HSLA.
- HWB.
- Named CSS colors.
- Inline color declarations.
- Inline background declarations.
- Border colors.
- Outline colors.
- Box shadows.
- Gradients.
- SVG fill and stroke.
- Pseudo-element colors.
- CSS custom properties containing literal colors.
- Tailwind arbitrary color values.
- Utility classes that bypass semantic tokens.
- JavaScript-generated styles.
- Third-party component overrides.

Include relevant files such as:

- `.css`
- `.scss`
- `.sass`
- `.tsx`
- `.ts`
- `.jsx`
- `.js`
- `.svg`

Exclude generated files, build output, dependency directories, and other irrelevant artifacts where appropriate.

Do not assume every literal color is a defect.

## 3.2 Classify every finding

Classify each discovered color into:

1. Accidental hard-coded color.
2. Semantic color that should use an existing token.
3. Primitive color definition.
4. Intentional one-off visual value.
5. Third-party integration requirement.
6. Data visualization or chart color.
7. Media or asset color.
8. Legacy or unused styling.
9. Uncertain classification requiring review.

For each finding, record:

- File path.
- Line or selector.
- Existing value.
- Context.
- Current light/dark behavior.
- Intended semantic meaning.
- Proposed token or justification.
- Risk of changing it.

Produce a complete audit inventory.

## 3.3 Token migration

Replace accidental hard-coded colors with the correct existing semantic tokens.

Prioritize:

- Backgrounds.
- Foregrounds.
- Borders.
- Inputs.
- Focus indicators.
- Muted content.
- Cards.
- Popovers.
- Destructive states.
- Success states.
- Warning states.
- Informational states.
- Disabled states.
- Hover and active states.
- Overlays.
- Shadows and elevation.

Use the token hierarchy established in Phase A.

Rules:

- Prefer semantic tokens over primitive palette references inside components.
- Do not create duplicate tokens.
- Do not introduce new tokens for isolated values without justification.
- Do not map unrelated colors to the same token merely to reduce the audit count.
- Preserve intentional visual distinctions.
- Do not change the meaning of success, warning, error, or informational states.
- Preserve data visualization semantics.
- Preserve scientific and educational media.

If a suitable token does not exist, evaluate whether it is a genuine system-level requirement before introducing one.

Every new token must have a documented purpose and theme behavior.

---

# 4. Scope B — Surface and Elevation System Cleanup

## 4.1 Surface inventory

Audit all application surfaces, including:

- Application background.
- Page background.
- Main content containers.
- Cards.
- Nested cards.
- Popovers.
- Dropdown menus.
- Dialogs.
- Drawers.
- Tooltips.
- Sidebars.
- Navigation surfaces.
- Tables.
- Table headers.
- Table rows.
- Form controls.
- Empty states.
- Loading states.
- Floating elements.
- Overlays.
- Authentication surfaces.

Identify inconsistent implementations of:

- Background.
- Foreground.
- Border.
- Radius.
- Shadow.
- Elevation.
- Opacity.
- Backdrop blur.
- Surface layering.

## 4.2 Surface hierarchy

Establish a consistent and documented surface hierarchy.

The hierarchy should make the relationship between surfaces clear without forcing every component to look identical.

Review:

- Base surfaces.
- Elevated surfaces.
- Interactive surfaces.
- Overlay surfaces.
- Nested surfaces.
- Disabled surfaces.

Use existing semantic tokens wherever possible.

Do not add unnecessary surface variants.

## 4.3 Elevation and shadow

Review all shadow definitions.

Determine whether they represent:

- Component separation.
- Overlay elevation.
- Interactive emphasis.
- Decorative styling.

Consolidate genuinely duplicated shadow definitions.

Preserve shadows that serve different purposes.

Ensure that the dark theme does not depend exclusively on subtle shadows to distinguish adjacent surfaces.

## 4.4 Radius and border consistency

Review radius usage against the component normalization work from Phase B.

Identify:

- Duplicate radius values.
- Unnecessary arbitrary radius declarations.
- Inconsistent component rounding.
- Borders that conflict with surface hierarchy.
- Components that bypass established radius conventions.

Migrate only where semantic equivalence is clear.

Do not blindly replace every radius with one global value.

---

# 5. Scope C — Theme and Token Integrity Audit

Validate that the final token architecture remains consistent.

## 5.1 Source-of-truth verification

Verify the authoritative runtime token sources established in Phase A.

Inspect:

- Runtime CSS token definitions.
- Semantic token definitions.
- Primitive token definitions.
- Light theme.
- Dark theme.
- Design-token catalogue.
- Token documentation.
- Token validation scripts.

Do not reintroduce historical or deprecated token packages.

Do not assume the JSON catalogue generates runtime CSS unless the actual implementation proves it.

## 5.2 Token integrity

Check:

- Duplicate definitions.
- Missing references.
- Undefined semantic tokens.
- Unused tokens.
- Incorrect theme overrides.
- Naming inconsistencies.
- Circular references.
- Invalid fallback values.
- Token references that bypass semantic layers.
- Stale documentation.

Distinguish between:

- Intentionally unused tokens.
- Tokens reserved for future use.
- Deprecated tokens.
- Accidentally orphaned tokens.

Do not delete a token merely because a simple search does not find it. Account for runtime references, dynamic usage, and external consumers.

## 5.3 Theme parity

Validate all relevant semantic tokens in:

- Light mode.
- Dark mode.
- System preference mode, if supported.

Ensure that:

- Semantic meaning remains consistent.
- Foreground/background combinations remain readable.
- Focus states remain visible.
- Disabled states remain understandable.
- Interactive states remain distinguishable.
- Overlays and nested surfaces remain visually coherent.

Do not change the established theme architecture from Phase C unless a documented critical defect requires a correction.

---

# 6. Scope D — Component and Styling Governance

## 6.1 Shared component compliance

Review shared primitives and commonly reused components.

Verify consistent use of:

- Semantic color tokens.
- Typography conventions.
- Radius conventions.
- Surface hierarchy.
- Focus behavior.
- Interaction states.
- Disabled states.
- RTL/LTR behavior.
- Reduced-motion behavior.

Do not redesign components.

Do not change public APIs without explicit approval.

## 6.2 Styling ownership

Establish clear ownership boundaries:

- Primitive tokens define foundational values.
- Semantic tokens define design meaning.
- Shared primitives consume semantic tokens.
- Application components consume shared primitives or semantic tokens where appropriate.
- Page-level styles are limited to genuinely page-specific requirements.
- Third-party overrides are isolated and documented.

Avoid duplicate styling implementations for the same responsibility.

Identify and document exceptions.

## 6.3 Legacy styling cleanup

Remove only styling that has been proven to be:

- Unused.
- Superseded.
- Duplicated without a valid reason.
- Contradictory to the established architecture.
- Safe to remove without breaking consumers.

Before removal:

1. Search for all references.
2. Check dynamic class construction.
3. Check runtime imports.
4. Check component consumers.
5. Check theme-specific usage.
6. Check tests and stories, if present.

Do not delete code based solely on static search results when dynamic usage is possible.

---

# 7. Scope E — Design-System Governance Rules

The final design system must have enforceable conventions.

Review and establish documentation for the following rules.

## 7.1 Token rules

- No arbitrary semantic color values inside shared components.
- No duplicate semantic tokens.
- Every token must have a defined purpose.
- Theme overrides must preserve semantic meaning.
- Deprecated tokens must have a migration path.
- New tokens must be justified and documented.

## 7.2 Component rules

- Shared components consume the established design-system tokens.
- New variants must have a clear semantic purpose.
- Public component APIs must remain stable unless explicitly approved.
- Interactive states must be documented.
- Accessibility behavior must not be optional by accident.

## 7.3 Styling rules

- Prefer semantic classes and tokens.
- Avoid duplicated global styles.
- Use logical CSS properties for direction-sensitive layouts where appropriate.
- Avoid arbitrary styling values when a suitable token exists.
- Document intentional exceptions.

## 7.4 Theme rules

- Theme behavior must follow the single authority established in Phase C.
- New components must work in all supported themes.
- Theme-specific overrides must not duplicate the entire component implementation.
- Do not introduce independent theme toggling mechanisms.

## 7.5 Accessibility rules

- New UI must follow the accessibility standards and checks established in Phase E.
- Focus indicators must remain visible.
- Color must not be the only way to communicate state.
- Reduced-motion preferences must be respected.
- Meaningful media must have appropriate accessible alternatives.

## 7.6 Responsive and i18n rules

- New layouts must preserve responsive behavior.
- Arabic and English must remain supported where the application supports both.
- RTL/LTR behavior must be tested.
- Mixed-direction content must be handled intentionally.
- Long content must not be silently hidden.

---

# 8. Scope F — Automated Governance and Regression Prevention

The final design system must be maintainable after this roadmap ends.

## 8.1 Token validation

Extend existing validation tooling where necessary to detect:

- Undefined token references.
- Invalid token definitions.
- Duplicate definitions.
- Deprecated token usage.
- Incorrect semantic references.
- Theme parity issues.

## 8.2 Hard-coded color detection

Introduce or improve a focused validation mechanism that identifies new hard-coded colors in application components.

The mechanism must:

- Understand the repository's actual file structure.
- Avoid scanning dependencies and generated outputs.
- Support documented exceptions.
- Avoid false positives where possible.
- Provide actionable file and line information.
- Be maintainable by future contributors.

Do not build an unnecessarily complex custom parser if existing tooling can provide reliable coverage.

A simple regular expression may be useful as an initial detector, but do not present it as a complete CSS parser.

Document its limitations.

## 8.3 Exception governance

If exceptions are necessary, establish a controlled mechanism.

Each exception should have:

- File or selector.
- Reason.
- Owner or responsible area, where available.
- Review rationale.
- Optional expiry or follow-up condition.

Do not create a blanket allowlist that effectively disables enforcement.

## 8.4 CI integration

Integrate the checks into the existing validation pipeline where appropriate.

Do not introduce duplicate CI workflows.

Do not make the pipeline unnecessarily slow.

Do not silently convert failures into warnings.

Verify that the checks fail when an actual prohibited pattern is introduced, using safe temporary fixtures or an isolated test directory.

Do not leave test fixtures or temporary violations in production source.

---

# 9. Scope G — Final Visual and Functional Regression Audit

Review representative application routes and component states.

Include:

- Primary application pages.
- Navigation.
- Forms.
- Dialogs.
- Dropdowns.
- Cards.
- Tables.
- Formulation-related interfaces.
- Empty states.
- Loading states.
- Error states.
- Authentication surfaces, if applicable.

Verify:

### Themes

- Light.
- Dark.
- System preference, where supported.

### Directions

- RTL.
- LTR.

### Motion

- Standard motion.
- Reduced motion.

### Viewports

- 320px.
- 375px.
- 430px.
- 640px.
- 768px.
- 1024px.
- 1280px.
- 1440px.
- 1920px.

### Accessibility

- Keyboard navigation.
- Focus visibility.
- Semantic structure.
- Contrast.
- Screen-reader behavior where manually tested.
- Forced-colors behavior where supported.

### Functional integrity

- Forms still work.
- Navigation still works.
- Dialogs still work.
- Dropdowns still work.
- Tables preserve all information.
- Theme switching works.
- Language switching works.
- No formulation or scientific behavior has changed.

Use existing browser automation and testing infrastructure.

Do not claim visual verification without actually inspecting rendered output.

---

# 10. Required Final Documentation

Produce a comprehensive final report under the established documentation structure.

Use the repository's existing naming conventions.

The report must include:

## A. Executive Summary

- Overall modernization objective.
- Final phase status.
- Main improvements.
- Remaining limitations.

## B. Phase Completion Overview

Summarize Phases A–G.

For each phase, record:

- Status.
- Main deliverables.
- Tests and verification.
- Unresolved conditions.
- Documentation references.

Do not rewrite historical phase results.

## C. Hard-coded Color Audit

Include:

- Total findings.
- Findings by category.
- Findings fixed.
- Intentional exceptions.
- Remaining findings.
- File-level references.

## D. Surface and Elevation Audit

Include:

- Surface hierarchy.
- Token usage.
- Shadow and radius decisions.
- Theme consistency.
- Remaining exceptions.

## E. Token Governance Audit

Include:

- Authoritative token sources.
- Token inventory.
- Missing references.
- Unused tokens.
- Deprecated tokens.
- Validation coverage.
- Theme parity results.

## F. Component Compliance

Include:

- Shared primitive compliance.
- Component styling consistency.
- Legacy styling removed.
- Intentional exceptions.
- Remaining issues.

## G. Automated Governance

Include:

- Validation commands.
- CI integration.
- Detection coverage.
- Known limitations.
- Example verification of failure detection.

## H. Final Regression Results

Include:

- Routes tested.
- Viewports tested.
- Themes tested.
- Directions tested.
- Motion preferences tested.
- Accessibility checks.
- Functional regression results.

Clearly distinguish automated and manual verification.

## I. Deferred Work and Risks

List all remaining issues.

For each issue, include:

- Description.
- Severity.
- Affected area.
- Reason for deferral.
- Recommended next action.

## J. Final Design-System Assessment

Evaluate:

- Consistency.
- Maintainability.
- Token governance.
- Component reuse.
- Theme architecture.
- Accessibility.
- Responsive behavior.
- Typography.
- RTL/LTR support.
- Automated enforcement.

Do not claim perfect or complete WCAG conformance based solely on automated tests.

---

# 11. Required Repository Updates

Update the established documentation sources:

- `AGENTS.md`.
- `ROADMAP.md`.
- Main UI modernization roadmap.
- Design-system documentation.
- Token documentation.
- Component guidelines.
- Theme guidelines.
- Accessibility guidelines.
- Responsive guidelines.
- Typography and i18n guidelines.
- Governance and validation documentation.

Create a final completion report.

Ensure:

- All links are valid.
- Phase statuses are accurate.
- Decisions are traceable.
- Deferred work is visible.
- Future contributors can understand how to extend the design system safely.

Do not erase previous decision records.

---

# 12. Final Validation Gates

Run the applicable existing project checks.

At minimum, evaluate:

1. Formatting.
2. Lint.
3. TypeScript.
4. Unit tests.
5. Component tests.
6. Accessibility tests.
7. Browser tests.
8. Token validation.
9. Hard-coded color governance checks.
10. Theme verification.
11. RTL/LTR verification.
12. Reduced-motion verification.
13. Production build.
14. `git diff --check`.

Use actual repository commands.

Record exact commands and results.

Do not claim a check passed if it was not executed.

If TypeScript checking is bypassed by build configuration, report that limitation.

If browser, visual, screen-reader, or manual testing was not performed, mark it NOT RUN.

### Regression handling

For each failure:

1. Determine whether it existed before Phase G.
2. Determine whether Phase G introduced it.
3. Capture evidence.
4. Fix only in-scope regressions.
5. Document unrelated pre-existing failures.

Never weaken tests, suppress warnings globally, or remove validation to obtain a green result.

---

# 13. Final Acceptance Criteria

Phase G can be marked COMPLETE only when:

- The hard-coded color audit is complete.
- Accidental hard-coded colors are migrated or explicitly justified.
- Surface and elevation conventions are documented.
- Token source-of-truth remains unambiguous.
- Theme parity is verified.
- Shared components follow established governance.
- Legacy styling cleanup is evidence-based.
- Automated governance checks are operational.
- CI integration is verified where applicable.
- Final regression checks pass.
- Documentation is complete and linked.
- No unexplained new regressions remain.
- All limitations are explicitly recorded.

Otherwise use:

- COMPLETE WITH CONDITIONS.
- BLOCKED.
- INCOMPLETE.

Do not mark the roadmap complete merely because implementation has stopped.

---

# 14. Final Delivery

At the end, provide:

1. Phase G status.
2. Summary of changes.
3. Hard-coded color audit statistics.
4. Surface cleanup results.
5. Token governance results.
6. Component compliance results.
7. Automated validation and CI results.
8. Final regression test results.
9. Documentation created or updated.
10. Known limitations and deferred work.
11. Pre-existing failures versus new regressions.
12. Confirmation that no commits, pushes, merges, resets, or Git history modifications were performed.
13. Final roadmap status.
14. Recommended maintenance practices.

## Final instruction

This is the final phase of the UI Design System Modernization Roadmap.

Do not automatically start another implementation phase.

Stop after producing the final report and wait for review.

The final report must provide an honest assessment of what is implemented, what is verified, what remains incomplete, and what future contributors must preserve.

The objective is not simply to finish the roadmap. The objective is to leave behind a coherent, enforceable, accessible, and maintainable design system.