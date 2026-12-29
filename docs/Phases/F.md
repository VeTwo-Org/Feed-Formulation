# Phase F — Motion, Media, Typography & i18n

## 1. Mission

Execute Phase F of the UI Design System Modernization Roadmap.

The objective is to audit, standardize, and improve the application's motion behavior, media handling, typography, and internationalization foundations.

This phase must build upon the completed work from Phases A–E, preserve the established design-token and component architecture, and improve consistency, accessibility, responsiveness, and bilingual usability.

This is a focused infrastructure and experience-hardening phase. It is NOT a visual redesign.

The expected outcome is a documented and tested implementation in which:

- Motion behavior is consistent, intentional, and respectful of reduced-motion preferences.
- Images and other media are rendered accessibly and efficiently.
- Typography is consistent, readable, and correctly configured for Arabic and English.
- RTL and LTR layouts behave predictably.
- Mixed Arabic/English content does not introduce avoidable directionality or punctuation problems.
- Existing application behavior, domain logic, scientific data, and public APIs remain unchanged.

Do not begin implementation until the required preparation and readiness checks are complete.

---

## 2. Mandatory Preparation

Before changing any files:

1. Read the repository's `AGENTS.md`.
2. Read the repository's `ROADMAP.md`.
3. Read the complete UI Design System Modernization Roadmap.
4. Read the Phase A, B, C, D, and E implementation reports.
5. Read all relevant design-system documentation and decisions created by previous phases.
6. Inspect the current working tree:
   - `git status --short`
   - `git diff`
   - `git diff --cached`
7. Identify uncommitted user changes and preserve them.
8. Review the actual implementation of:
   - Design tokens and global styles.
   - Theme infrastructure.
   - Shared UI primitives.
   - Responsive layouts and tables.
   - Accessibility utilities and automated checks.
   - Typography and font configuration.
   - Locale and directionality handling.
   - Image and media components.
   - Existing animation and scrolling libraries.

### Previous-phase readiness

Verify that Phase E has a documented completion status.

If Phase E is blocked or has unresolved critical accessibility findings:

- Do not silently treat it as complete.
- Identify which findings directly affect Phase F.
- Resolve only issues that are necessary and explicitly within Phase F scope.
- Document unrelated blockers.
- Do not weaken accessibility requirements to make this phase pass.

If an earlier phase has unresolved decisions that affect motion, typography, media, or directionality, stop and document the dependency before making assumptions.

---

## 3. Scope A — Motion System Audit and Standardization

### 3.1 Inventory existing motion

Inspect the entire application for:

- CSS transitions.
- CSS keyframe animations.
- Hover and focus transitions.
- Loading and skeleton animations.
- Dialog, dropdown, popover, and drawer transitions.
- Page and route transitions.
- Scroll behavior.
- Animated illustrations and media.
- JavaScript-driven animations.
- GSAP usage, if present.
- Lenis usage, if present.
- Any other installed animation or smooth-scrolling libraries.

Identify:

- Where each animation is defined.
- Which component owns it.
- Whether it is essential or decorative.
- Whether it respects reduced-motion preferences.
- Whether it duplicates another implementation.
- Whether it creates accessibility or performance problems.

Do not introduce a new animation library.

Do not remove existing animation dependencies without proving that they are unused and checking their consumers.

### 3.2 Define motion conventions

Based on the existing design system, establish documented conventions for:

- Short interaction transitions.
- Standard component transitions.
- Longer decorative transitions.
- Easing curves.
- Duration categories.
- Transform and opacity usage.
- Loading feedback.
- Modal and overlay transitions.
- Scroll behavior.

Reuse existing tokens where appropriate.

If motion tokens are needed, define them consistently with the token governance established in Phase A.

Avoid arbitrary values scattered across components.

Do not create a large motion-token system without a demonstrated need.

### 3.3 Reduced-motion support

Implement and verify reduced-motion behavior.

The implementation must account for:

- `prefers-reduced-motion: reduce`.
- CSS transitions.
- CSS keyframe animations.
- JavaScript animation logic.
- GSAP timelines, if present.
- Lenis or smooth-scrolling behavior, if present.
- Animated loading indicators.
- Decorative movement.
- Page transitions.
- Hover and focus effects.

Requirements:

1. Nonessential movement must be removed, reduced, or replaced with a suitable static state when reduced motion is requested.
2. Essential interaction feedback must remain understandable.
3. Functional state changes must not depend exclusively on animation.
4. Focus visibility must not depend on animated effects.
5. Smooth scrolling must respect the user's motion preference.
6. JavaScript animation systems must detect and respond to preference changes where applicable.
7. Avoid global rules that unintentionally break essential component behavior.

Do not assume that a CSS-only solution is sufficient if JavaScript animation libraries control movement.

### 3.4 Motion testing

Test:

- Default motion behavior.
- Reduced-motion behavior.
- Runtime preference changes.
- Dialog and popover transitions.
- Loading states.
- Scrolling behavior.
- Navigation and route transitions.
- Keyboard focus during transitions.
- Components that mount and unmount during animation.

Record any animation that cannot be tested automatically.

---

## 4. Scope B — Media and Image Handling

### 4.1 Media inventory

Inspect:

- Native `<img>` elements.
- Next.js image components, if applicable.
- SVG assets.
- Background images.
- Icons and illustrations.
- Responsive images.
- Video and audio elements.
- Embedded media.
- Media used inside tables, cards, dialogs, and educational content.

Create an inventory of:

- File or component location.
- Media type.
- Rendering mechanism.
- Accessibility behavior.
- Loading strategy.
- Sizing and aspect-ratio behavior.
- Known warnings or performance concerns.

### 4.2 Image rendering

Review image usage for:

- Appropriate rendering components.
- Intrinsic width and height.
- Stable aspect ratios.
- Layout-shift prevention.
- Responsive sizing.
- Appropriate loading priority.
- Lazy loading where appropriate.
- Correct decoding behavior.
- Correct alternative text.
- Decorative-image handling.

Where Next.js is used, evaluate whether `next/image` is appropriate for each case.

Do not mechanically replace every `<img>` element.

Choose the rendering approach based on the actual asset source, architecture, and use case.

Avoid unnecessary image optimization complexity.

### 4.3 Alternative text and semantics

For each meaningful image:

- Provide accurate alternative text.
- Avoid redundant descriptions.
- Avoid using filenames as alternative text.
- Preserve meaningful context.
- Use empty alternative text for decorative images when appropriate.

For SVG:

- Inspect accessible naming.
- Review `<title>` and `<desc>` usage where applicable.
- Check duplicate SVG IDs.
- Avoid introducing invalid or conflicting IDs.
- Ensure decorative SVGs do not create unnecessary screen-reader output.

### 4.4 Video and audio

Where video or audio exists, inspect:

- Captions.
- Transcripts.
- Accessible controls.
- Keyboard operation.
- Poster images.
- Loading behavior.
- Responsive sizing.
- Reduced-motion implications for autoplaying or moving media.

Do not invent captions, transcripts, or media content.

If required content is unavailable, document the missing requirement instead of fabricating it.

### 4.5 Media verification

Test:

- Missing or invalid media sources.
- Image loading failures.
- Responsive image behavior.
- Aspect-ratio stability.
- Alternative text.
- Decorative-image semantics.
- SVG accessibility.
- Video/audio controls where applicable.

Do not modify scientific or educational source media without explicit authorization.

---

## 5. Scope C — Typography System

### 5.1 Typography inventory

Inspect:

- Font files.
- Font-face declarations.
- Font families.
- Font weights.
- Variable font configuration.
- Font loading strategy.
- Global typography styles.
- Heading hierarchy.
- Body text.
- Labels and form controls.
- Tables and numeric data.
- Code and technical content.
- Arabic and English typography.

Identify duplicate declarations, incorrect references, unused font files, and misleading font-family declarations.

### 5.2 Arabic and English font correctness

Verify the actual font files and their supported scripts.

Do not assume that a font supports Arabic because its name or declaration suggests it.

Check:

- Arabic glyph coverage.
- Latin glyph coverage.
- Font fallback behavior.
- Available font weights.
- Variable font axes, if applicable.
- Bold and semibold rendering.
- Numeric glyph appearance.
- Punctuation and diacritic rendering.

If the existing Arabic font declaration is misleading or incorrect, correct it only after verifying the actual font files and their capabilities.

Do not invent font names or declare unsupported weights.

### 5.3 Typography conventions

Review and document:

- Font-family hierarchy.
- Heading scale.
- Body text scale.
- Small and helper text.
- Line heights.
- Font weights.
- Letter spacing.
- Numeric typography.
- Table typography.
- Scientific units and symbols.
- Superscripts and subscripts.
- Long text wrapping.
- Truncation and overflow behavior.

Ensure that typography remains readable across supported screen sizes.

Pay special attention to:

- Dense formulation tables.
- Scientific values.
- Nutrient names and units.
- Long ingredient names.
- Arabic text.
- Mixed Arabic/English labels.
- Form errors and validation messages.

Do not alter scientific values, units, precision, or domain formatting.

### 5.4 Font loading and fallback

Review font loading for:

- Unnecessary blocking.
- Appropriate preload behavior.
- Font-display strategy.
- Fallback fonts.
- Layout shifts.
- Missing font files.
- Incorrect asset paths.

Avoid preloading every font file.

Preload only fonts that are genuinely critical to the initial rendering experience.

Verify that the application remains readable before custom fonts finish loading.

---

## 6. Scope D — Internationalization and Directionality

### 6.1 Existing locale architecture

Inspect the current implementation before introducing changes.

Identify:

- Supported languages.
- Locale configuration.
- Translation mechanisms.
- Language selection behavior.
- HTML language attributes.
- Directionality handling.
- Locale-specific typography.
- Existing RTL/LTR utilities.
- Components with direction-dependent layout.

Do not introduce a new internationalization framework unless the existing architecture is demonstrably insufficient and the change is approved.

### 6.2 Language and direction semantics

Verify that the document and relevant sections use correct language and direction attributes.

Review:

- `<html lang="...">`.
- `<html dir="...">`.
- Direction changes when switching languages.
- Nested content with a different language or direction.
- Dialogs and portals.
- Dropdowns and popovers.
- Form fields.
- Tables.
- Navigation.
- Breadcrumbs.
- Numeric and scientific content.

Use semantic direction attributes where appropriate.

Do not rely exclusively on CSS selectors to infer the language of content.

### 6.3 RTL/LTR layout correctness

Review direction-sensitive styles and replace unnecessary physical-direction assumptions with logical CSS properties where appropriate.

Examples include:

- `margin-inline-start`.
- `margin-inline-end`.
- `padding-inline`.
- `inset-inline-start`.
- `inset-inline-end`.
- `border-inline-start`.
- `border-inline-end`.
- `text-align: start`.
- `text-align: end`.

Do not perform a blind global replacement.

Some physical directions are intentional, particularly for:

- Icons.
- Media controls.
- Graphs.
- Scientific diagrams.
- Direction-independent layouts.

Preserve intentional behavior and document exceptions.

### 6.4 Mixed-direction content

Review mixed Arabic/English content, especially:

- Ingredient names.
- Scientific abbreviations.
- Nutrient identifiers.
- Numeric values.
- Units.
- Email addresses.
- URLs.
- Technical identifiers.
- Formula expressions.
- Error messages.

Use appropriate bidi isolation techniques where necessary, such as semantic isolation elements or `dir` attributes.

Prevent punctuation, numbers, and Latin abbreviations from appearing in confusing positions.

Do not change underlying data values or identifiers to solve visual directionality problems.

### 6.5 RTL/LTR verification

Test the same relevant components in both directions.

Include:

- Navigation.
- Buttons and icons.
- Forms.
- Validation messages.
- Dialogs.
- Dropdowns.
- Tables.
- Formulation-related content.
- Empty states.
- Loading states.
- Long text.
- Mixed Arabic/English content.

Record unsupported or incomplete locale behavior explicitly.

---

## 7. Scope E — Responsive and Content Integrity

Verify that the motion, media, typography, and directionality improvements remain compatible with the responsive work completed in Phase D.

Check representative viewports:

- 320px.
- 375px.
- 430px.
- 640px.
- 768px.
- 1024px.
- 1280px.
- 1440px.
- 1920px.

Pay particular attention to:

- Long Arabic labels.
- Long English labels.
- Mixed-direction strings.
- Large numeric values.
- Dense scientific tables.
- Image aspect ratios.
- Dialog content.
- Navigation and menus.
- Font fallback behavior.

Do not solve typography or RTL problems by hiding important content or weakening responsive behavior.

Preserve all scientific and formulation information.

---

## 8. Scope F — Automated and Manual Tests

Build on the existing test infrastructure.

Do not introduce unnecessary testing frameworks or duplicate existing test capabilities.

### 8.1 Automated tests

Add or extend tests for:

**Motion**

- Reduced-motion behavior.
- Animation preference changes.
- Smooth-scrolling preference handling.
- Essential interaction feedback.

**Media**

- Meaningful image alternative text.
- Decorative image semantics.
- SVG accessible naming.
- Image sizing and aspect-ratio behavior where testable.

**Typography**

- Font configuration and asset references.
- Missing font assets.
- Critical typography token usage where appropriate.

**Directionality**

- Correct language and direction attributes.
- RTL/LTR component rendering.
- Mixed-direction content isolation where relevant.

### 8.2 Browser verification

Use the existing browser testing infrastructure.

Where supported, verify:

- Arabic locale.
- English locale.
- RTL direction.
- LTR direction.
- Reduced motion enabled.
- Reduced motion disabled.
- Font loading and fallback.
- Responsive behavior.
- Relevant interactive components.

Do not claim browser verification for environments that were not actually tested.

### 8.3 Manual verification

Create a checklist for cases that automated testing cannot reliably establish.

Include:

- Arabic typography readability.
- English typography readability.
- Mixed-direction punctuation.
- Motion comfort.
- Screen-reader interpretation of meaningful media.
- Video/audio accessibility where applicable.
- Font fallback appearance.
- Visual consistency across directions.

Clearly distinguish manual checks that were performed from checks that remain pending.

---

## 9. Strict Scope Boundaries

This phase MUST NOT:

1. Change feed formulation algorithms.
2. Change solver behavior.
3. Change nutrient requirements or scientific calculations.
4. Change source data, scientific values, units, or precision.
5. Change public APIs without explicit authorization.
6. Perform a full visual redesign.
7. Introduce a new i18n framework without justification and approval.
8. Introduce an unnecessary animation or media dependency.
9. Remove existing libraries without usage verification.
10. Replace images or educational media with invented content.
11. Remove meaningful content to solve layout problems.
12. Weaken accessibility behavior.
13. Hide warnings globally.
14. Modify unrelated application areas.
15. Commit, push, merge, rebase, reset, stash, or switch branches.

Preserve all pre-existing user changes.

If an out-of-scope issue is discovered, document it and leave it unchanged unless it blocks a required Phase F deliverable.

---

## 10. Required Documentation

Create a detailed Phase F report under the repository's established documentation structure.

Follow the naming conventions established by previous phase reports.

The report must include:

### A. Executive Summary

- Objectives.
- Final status.
- Main changes.
- Remaining limitations.

### B. Baseline Audit

- Existing motion architecture.
- Existing media architecture.
- Existing typography configuration.
- Existing locale and directionality architecture.

### C. Motion Results

- Inventory.
- Conventions established.
- Reduced-motion implementation.
- Libraries and components affected.
- Test results.

### D. Media Results

- Image and media inventory.
- Rendering decisions.
- Accessibility improvements.
- Loading and responsive behavior.
- Remaining issues.

### E. Typography Results

- Font inventory.
- Arabic and English font verification.
- Typography conventions.
- Font loading improvements.
- Remaining issues.

### F. i18n and Directionality Results

- Locale architecture.
- Language and direction handling.
- RTL/LTR improvements.
- Mixed-direction handling.
- Remaining limitations.

### G. Testing Evidence

For each test, record:

- Exact command.
- Result.
- Pass/fail status.
- Relevant output or evidence.
- Whether the test was automated or manual.

### H. Risks and Deferred Work

Clearly identify:

- Unresolved issues.
- Missing assets.
- Unsupported locales.
- Browser-specific concerns.
- Manual checks not performed.
- Any dependency on future work.

### I. Phase G Readiness

Explain whether the repository is ready for the final governance and cleanup phase.

---

## 11. Repository State Documentation

Update:

- `AGENTS.md`.
- `ROADMAP.md`.
- The main UI modernization roadmap.
- Relevant design-system documentation.
- Motion documentation.
- Media documentation.
- Typography documentation.
- i18n and directionality documentation.
- The Phase F report.

Ensure that all documentation links are valid.

Update the roadmap with:

- Phase F status.
- Completed tasks.
- Deferred tasks.
- Remaining blockers.
- Phase G readiness.

Do not rewrite historical reports to make earlier phases appear more successful than they were.

Preserve the decision history.

---

## 12. Validation Gates

Run the repository's applicable checks using the existing package manager and scripts.

At minimum, evaluate:

1. Formatting checks.
2. Lint.
3. TypeScript checks.
4. Existing UI unit tests.
5. Relevant component tests.
6. Accessibility tests introduced or extended in Phase E.
7. Motion tests.
8. Media tests.
9. Typography configuration tests.
10. RTL/LTR tests.
11. Existing browser tests.
12. Production build.
13. Design-token validation.
14. `git diff --check`.

Use the actual repository scripts. Do not invent commands.

If a check cannot run:

- Mark it NOT RUN.
- Explain why.
- Do not report it as passed.

If a check fails:

- Determine whether it is a pre-existing failure or a regression.
- Capture evidence.
- Fix regressions within Phase F scope.
- Do not hide or suppress failures.

If the build passes while TypeScript checking is bypassed or configured to ignore errors, report that limitation explicitly.

### Final gate

Phase F may be marked COMPLETE only when:

- All required in-scope changes are implemented.
- Reduced-motion behavior is verified.
- Media accessibility requirements are addressed.
- Typography and font configuration are verified.
- RTL/LTR behavior is tested.
- Required automated tests pass.
- Existing functionality remains intact.
- Documentation is complete.
- No new unexplained regressions exist.

Otherwise use:

- COMPLETE WITH CONDITIONS.
- BLOCKED.
- INCOMPLETE.

Never use COMPLETE merely because the implementation work has stopped.

---

## 13. Final Response Format

At the end, provide a concise but evidence-based report containing:

1. Phase F status.
2. Summary of implemented changes.
3. Files and major components affected.
4. Tests executed and their results.
5. Tests not executed.
6. Known limitations.
7. Pre-existing failures versus new regressions.
8. Documentation created or updated.
9. Confirmation that no commits or Git history modifications were made.
10. Phase G readiness assessment.

Do not begin Phase G automatically.

Stop after Phase F and wait for review.

**The next phase is Phase G — Hard-coded Colours, Surface Cleanup & Final Governance Audit.**