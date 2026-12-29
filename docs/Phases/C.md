# Phase C — Theme Architecture Unification

## VeTwo Feed Formulation — UI Design System Modernization

### 1. Mission

Execute Phase C of the approved UI Design System Modernization Roadmap.

The objective is to establish one predictable, reliable, and maintainable theme-management architecture for the application.

The application must support:

- Light theme.
- Dark theme.
- System-preference theme.
- Persistent user preference.
- Correct initial theme before the application becomes visible.
- Consistent behavior across server rendering and client hydration.
- Reliable theme switching.
- Accessible theme controls.
- Correct semantic token resolution.
- No competing theme authorities.

The central architectural requirement is:

**There must be one authoritative theme-management mechanism.**

All application components must consume the resolved theme consistently rather than independently controlling document classes, theme state, or persistence.

This is an architecture and behavior phase, not a visual redesign.

---

### 2. Mandatory Preparation

Before implementation:

1. Read `AGENTS.md`.
2. Read `ROADMAP.md`.
3. Read the approved UI modernization roadmap.
4. Read the Phase A completion report.
5. Read the Phase A token governance documentation.
6. Read the Phase B completion report.
7. Read the Phase B primitive contract and component inventory.
8. Review unresolved findings and owner decisions from previous phases.
9. Inspect the current Git status and diff.

Verify that:

- Token governance is established.
- Light and dark semantic tokens are documented.
- Theme-related primitive behavior is understood.
- Existing theme controls and providers are inventoried.
- No unresolved prerequisite prevents safe theme work.

Preserve all existing user modifications.

If Phase B is blocked or incomplete in a way that affects this phase, stop and report the dependency.

---

### 3. Scope and Boundaries

#### In scope

- Theme architecture investigation.
- Theme authority selection.
- Provider and context architecture.
- Theme preference persistence.
- System preference detection.
- Initial theme resolution.
- Server/client hydration behavior.
- Flash-of-incorrect-theme prevention.
- Theme switching.
- Theme control accessibility.
- Removal of competing theme mechanisms.
- Theme-specific token resolution.
- Theme behavior tests.
- Theme documentation.

#### Out of scope

Do not:

- Redesign the light palette.
- Redesign the dark palette.
- Change the token architecture established in Phase A.
- Rebuild UI primitives from Phase B.
- Redesign page layouts.
- Change business logic.
- Change formulation behavior.
- Replace the styling framework.
- Introduce a second theme provider.
- Add unnecessary dependencies.
- Modify unrelated application features.

Do not change the visual meaning of existing tokens unless a verified theme-resolution defect requires a minimal correction.

---

### 4. Step 1 — Investigate Existing Theme Implementations

Perform a repository-wide investigation of theme-related code.

Inspect:

- `next-themes` installation and configuration.
- Theme providers.
- Theme context and hooks.
- `ThemeToggler`.
- Direct DOM manipulation.
- `document.documentElement` class changes.
- `data-theme` attributes.
- `localStorage` access.
- Cookie-based persistence.
- `prefers-color-scheme` handling.
- Inline initialization scripts.
- Theme-related CSS selectors.
- Theme controls in headers and navigation.
- Server-side rendering configuration.
- Hydration suppression.
- Alternative or unused theme implementations.

Search for all code paths that can:

- Read the current theme.
- Change the current theme.
- Persist a theme preference.
- Apply theme classes or attributes.
- Override system preference.
- Initialize the theme before React hydration.

Produce a complete inventory.

For each implementation, record:


| Implementation | Location | Responsibility | Active? | Consumers | Risks |
| -------------- | -------- | -------------- | ------- | --------- | ----- |


Pay particular attention to the previously identified architectural issue involving multiple theme mechanisms:

- `next-themes`.
- Direct-DOM `ThemeToggler`.
- Alternative or unused theme implementations.

Verify the current state instead of assuming the previous audit remains accurate.

Do not remove anything until its consumers and runtime behavior are understood.

---

### 5. Step 2 — Evaluate and Select One Theme Authority

Evaluate the existing implementation before selecting the architecture.

Consider:

- Compatibility with the existing Next.js version.
- Server-side rendering.
- Client-side navigation.
- Hydration behavior.
- System preference support.
- Persistence.
- Initial theme application.
- Accessibility.
- Existing dependencies.
- Maintenance complexity.
- Existing project conventions.

Determine whether the best solution is:

- Keeping and correctly configuring the existing `next-themes` implementation.
- Retaining an existing custom theme implementation.
- Consolidating around another already-installed mechanism.

Do not introduce a new dependency merely to solve a problem that existing infrastructure can handle.

Document the decision and explain why the selected implementation is preferable.

The selected authority must own:

1. Reading the stored preference.
2. Resolving the effective theme.
3. Detecting system preference.
4. Updating the active theme.
5. Persisting explicit user choices.
6. Updating the document theme marker.
7. Synchronizing theme changes across relevant UI consumers.

There must not be competing implementations.

**Acceptance criteria:**

- One authoritative theme mechanism is selected.
- The ownership of each responsibility is explicit.
- Existing duplicate mechanisms are identified for consolidation.
- The decision is documented.

---

### 6. Step 3 — Define Theme Resolution Semantics

Establish precise theme semantics.

The user-facing preference should support:

- `light`
- `dark`
- `system`

The effective theme must resolve to:

- `light`
- `dark`

Define the resolution rules:


| User Preference | System Preference | Effective Theme |
| --------------- | ----------------- | --------------- |
| light           | light             | light           |
| light           | dark              | light           |
| dark            | light             | dark            |
| dark            | dark              | dark            |
| system          | light             | light           |
| system          | dark              | dark            |


The system preference must be observed when the stored preference is `system`.

Changing the operating-system preference must update the effective theme when system mode is active.

Changing the operating-system preference must not override an explicit user choice of `light` or `dark`.

Document the distinction between:

- Stored preference.
- Effective theme.
- System preference.

Do not treat `system` as a CSS theme value unless the architecture explicitly requires such a representation.

---

### 7. Step 4 — Implement Reliable Initial Theme Resolution

The application must apply the correct theme before the user sees the page whenever the chosen architecture supports it.

Investigate the current rendering pipeline and determine how to prevent:

- Flash of incorrect theme.
- Light-theme flash before dark theme.
- Dark-theme flash before light theme.
- Hydration mismatch.
- Incorrect initial theme after refresh.
- Incorrect theme during client-side navigation.

The implementation must correctly handle:

1. First visit with no stored preference.
2. Existing stored light preference.
3. Existing stored dark preference.
4. Stored system preference.
5. System preference changes.
6. Server-rendered routes.
7. Client-side navigation.

If an initialization script is needed:

- Keep it minimal.
- Avoid unsafe inline script patterns.
- Follow the framework's security requirements.
- Use an appropriate CSP-compatible strategy where applicable.
- Avoid duplicating the theme-resolution logic in multiple locations.

If a server-readable cookie is required by the selected architecture, document why and how it stays synchronized with the client preference.

Do not add hydration suppression globally.

Use hydration suppression only where the framework and actual markup require it, with an explicit explanation.

---

### 8. Step 5 — Consolidate Theme Controls

Inspect every theme control in the application.

Identify:

- Duplicate togglers.
- Controls with inconsistent behavior.
- Controls that directly manipulate the DOM.
- Controls that do not persist preferences.
- Controls that cannot select system mode.
- Controls with inaccessible labels.
- Controls that display the wrong current state.

Consolidate them around the selected theme authority.

The user-facing control must expose the supported preference options.

If the existing interface only offers a binary toggle, determine the smallest consistent change needed to support `system` without redesigning the application navigation.

Ensure:

- The current preference is represented correctly.
- The effective theme is not confused with the stored preference.
- The control has an accessible name.
- Keyboard operation works.
- State changes are announced appropriately.
- The control does not create hydration warnings.
- Repeated interaction does not produce inconsistent state.

Preserve existing public component APIs where possible.

If changing an API is unavoidable, document all consumers and request approval before implementing a breaking change.

---

### 9. Step 6 — Remove Competing Theme Mechanisms

After the authoritative implementation is working and verified:

1. Identify obsolete theme providers.
2. Identify unused hooks and contexts.
3. Identify direct-DOM theme mutation code.
4. Identify duplicate persistence logic.
5. Identify unused initialization scripts.
6. Identify outdated theme documentation.
7. Identify alternative theme implementations no longer required.

Remove only implementations proven to be obsolete.

For every removal:

- Search all imports and references.
- Inspect runtime entry points.
- Inspect indirect consumers.
- Verify that no required functionality depends on it.
- Verify that its responsibilities are handled by the selected authority.

Do not delete files simply because they are not directly imported.

Preserve useful compatibility wrappers if removing them would create unnecessary public API breakage.

Do not leave misleading commented-out theme implementations.

---

### 10. Step 7 — Verify Theme Token Integration

Use the token architecture established in Phase A.

Verify that the selected theme authority activates the expected semantic token values.

Inspect:

- Global background.
- Foreground.
- Cards.
- Popovers.
- Muted surfaces.
- Borders.
- Inputs.
- Focus rings.
- Destructive states.
- Selection states.
- Form controls.
- Overlay surfaces.
- Application shells.

Confirm that theme switching changes semantic token resolution without requiring component-specific theme manipulation.

Do not introduce raw colors into components to compensate for incorrect theme resolution.

Do not change the overall palette as part of this phase.

If a token defect is discovered, classify it:

- Theme resolution defect.
- Token definition defect.
- Component implementation defect.
- Application-specific styling exception.

Fix only defects within this phase's scope.

Record all deferred findings for the appropriate later phase.

---

### 11. Step 8 — Test Theme Behavior

Create comprehensive tests using the existing testing stack.

Do not introduce a new testing framework.

#### Preference resolution tests

Test:

- Explicit light preference.
- Explicit dark preference.
- System preference with light OS setting.
- System preference with dark OS setting.
- Missing preference.
- Invalid stored preference.
- Preference restoration.

#### System synchronization tests

Test:

- System changes from light to dark.
- System changes from dark to light.
- Explicit light preference ignores system changes.
- Explicit dark preference ignores system changes.
- Switching from explicit mode to system mode resumes system synchronization.

#### Persistence tests

Test:

- Saving explicit light preference.
- Saving explicit dark preference.
- Saving system preference.
- Reload behavior.
- Invalid or unavailable storage.
- Consistency between stored and effective preferences.

#### Theme control tests

Test:

- Accessible name.
- Keyboard interaction.
- Current selection.
- State updates.
- Repeated switching.
- System option.
- Correct integration with the selected authority.

#### Rendering tests

Test:

- Correct initial theme marker.
- No duplicate theme authorities.
- No unexpected hydration warnings.
- Correct effective theme after initialization.
- Correct behavior after client-side navigation.

Mock browser APIs deliberately.

Avoid tests that pass only because the test environment does not model actual browser behavior.

---

### 12. Step 9 — Browser Verification

Use the existing browser automation infrastructure where available.

Test actual application routes.

Verify:

1. First visit with a light system preference.
2. First visit with a dark system preference.
3. Reload with explicit light preference.
4. Reload with explicit dark preference.
5. Reload with system preference.
6. Switching themes during runtime.
7. Changing OS preference while system mode is active.
8. Navigating between routes after changing the theme.
9. Opening overlays and menus in both themes.
10. Theme controls on relevant responsive layouts.

Check for:

- Flash of incorrect theme.
- Hydration warnings.
- Console errors.
- Incorrect CSS variables.
- Unstyled initial content.
- Theme state disagreement between controls and page.
- Unexpected layout changes.

Record:

- Actual routes.
- Browser and version.
- Test conditions.
- Viewports.
- Observed results.

If the environment cannot simulate OS-level theme changes, state that explicitly.

Do not claim browser verification if only unit tests were executed.

---

### 13. Step 10 — Performance and Security Review

Evaluate the selected architecture for:

- Initial JavaScript cost.
- Initialization timing.
- Unnecessary rerenders.
- Repeated storage reads.
- Repeated DOM mutations.
- Event listener cleanup.
- Memory leaks.
- Unsafe inline scripts.
- CSP compatibility.
- Storage failure handling.

Do not optimize speculatively.

Apply only changes supported by measured or demonstrable issues.

Do not introduce unsafe HTML injection to initialize the theme.

If inline initialization is necessary, follow the application's security model.

Document any remaining constraints.

---

### 14. Step 11 — Documentation

Update the canonical design-system documentation.

Document:

1. Selected theme authority.
2. Why it was selected.
3. Stored preference versus effective theme.
4. Supported preference values.
5. System preference behavior.
6. Persistence strategy.
7. Initial theme initialization.
8. SSR and hydration considerations.
9. Theme control integration.
10. Rules for adding theme-aware components.
11. Rules against direct DOM theme manipulation.
12. Testing procedures.
13. Known limitations.

Add a concise theme architecture diagram using Mermaid where useful.

The documentation must reflect the actual implementation.

Do not document behavior that was only planned but not implemented.

---

### 15. Step 12 — Verification Gates

Run all relevant existing checks.

At minimum:

- Formatting.
- Linting.
- TypeScript checks.
- UI unit tests.
- Theme-specific tests.
- Production build.
- Token validation.
- Existing accessibility checks.
- Existing browser tests.
- `git diff --check`.

Verify:

- Only one theme authority remains.
- No duplicate persistence implementation remains active.
- No direct-DOM theme toggler competes with the provider.
- Light and dark themes resolve correctly.
- System preference works correctly.
- Initial theme behavior is correct.
- Existing component APIs remain compatible.
- No scientific or domain logic changed.
- No unrelated files were modified.

Classify every failure as:

- New regression.
- Pre-existing baseline failure.
- Environment limitation.
- Unrelated repository issue.

Record exact commands and results.

Do not hide failures or claim unexecuted tests passed.

---

### 16. Step 13 — Final Diff and Scope Audit

Before completion:

1. Review the entire Git diff.
2. Verify all removed implementations are genuinely obsolete.
3. Verify all theme controls use the selected authority.
4. Verify documentation matches the code.
5. Verify no Phase A governance rule was violated.
6. Verify Phase B primitive contracts remain intact.
7. Run `git diff --check`.
8. Confirm no unrelated user modifications were overwritten.

Do not commit, push, merge, reset, stash, or switch branches.

---

### 17. Required Deliverables

Create a Phase C completion report under the established documentation location.

The report must include:

#### A. Theme Architecture Decision Record

Document:

- Existing architecture.
- Alternatives evaluated.
- Selected authority.
- Decision rationale.
- Trade-offs.
- Rejected alternatives.
- Migration implications.

#### B. Theme Implementation Report

Document:

- Provider and initialization changes.
- Persistence strategy.
- System synchronization.
- Theme controls.
- Removed duplicate mechanisms.
- Compatibility considerations.

#### C. Theme Test Matrix

Document all tested preferences, states, routes, and browser conditions.

#### D. Phase C Completion Report

Include:

- Executive summary.
- Baseline state.
- Phase A and B prerequisite verification.
- Theme implementation inventory.
- Selected architecture.
- Files changed.
- Files removed.
- Tests executed.
- Browser verification.
- Performance/security findings.
- Known limitations.
- Remaining risks.
- Owner decisions.
- Phase D readiness.

Update:

- `AGENTS.md` with concise theme architecture rules and documentation links.
- `ROADMAP.md` with accurate Phase C status and completion report link.

Do not duplicate the full architecture document inside `AGENTS.md`.

---

### 18. Final Report Format

# Phase C — Theme Architecture Unification

## 1. Status

Choose:

- COMPLETE
- COMPLETE WITH CONDITIONS
- BLOCKED
- INCOMPLETE

## 2. Prerequisite Verification

Explain Phase A and Phase B readiness.

## 3. Existing Architecture Audit

List all discovered theme mechanisms and their previous responsibilities.

## 4. Selected Theme Authority

Explain the selected architecture and decision rationale.

## 5. Implemented Changes

List all significant implementation changes.

## 6. Persistence and System Synchronization

Explain how preferences are stored, restored, and resolved.

## 7. Initial Rendering and Hydration

Explain how incorrect-theme flashes and hydration issues were handled and verified.

## 8. Removed or Deprecated Implementations

List every removed or retained legacy mechanism and explain why.

## 9. Test Results

Use:


| Check | Exact Command | Result | Notes |
| ----- | ------------- | ------ | ----- |


Use:

- PASS
- FAIL
- BLOCKED
- NOT RUN

## 10. Browser Verification

List actual routes, browsers, viewports, and test scenarios.

## 11. Documentation

List all created and modified documents.

## 12. Risks and Limitations

Explain unresolved issues.

## 13. Owner Decisions

List any decisions requiring approval.

## 14. Phase D Readiness

Choose:

- READY
- READY WITH CONDITIONS
- NOT READY

Explain the reasoning.

---

### 19. Critical Execution Rules

- Maintain exactly one authoritative theme-management mechanism.
- Preserve Phase A token governance.
- Preserve Phase B primitive contracts.
- Do not redesign the visual palette.
- Do not introduce unnecessary dependencies.
- Do not use direct DOM manipulation as a competing theme authority.
- Do not duplicate persistence logic.
- Do not introduce global hydration suppression.
- Preserve existing application behavior.
- Preserve existing user changes.
- Do not modify scientific or domain logic.
- Do not weaken tests.
- Document architectural decisions.
- Stop when an owner decision is required.
- Do not begin Phase D automatically.

**The expected result is a single, predictable theme architecture that correctly handles user preference, system preference, persistence, server rendering, hydration, and runtime switching across the entire application.**