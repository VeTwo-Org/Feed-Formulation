# Phase D — Responsive Tables & Content Layout

## VeTwo Feed Formulation — UI Design System Modernization

### 1. Mission

Execute Phase D of the approved UI Design System Modernization Roadmap.

The objective is to audit and improve responsive behavior across the application's tables and content layouts.

The application contains data-heavy interfaces where users need to inspect, compare, and understand structured information.

Responsive improvements must preserve:

- Data accuracy.
- Column relationships.
- Row relationships.
- Scientific meaning.
- Units and labels.
- Numerical precision.
- Table semantics.
- Accessibility.
- Existing application functionality.

The objective is not to make every table fit into a narrow viewport by shrinking its contents.

Instead, choose an appropriate responsive presentation strategy for each table based on its information architecture and actual usage.

Possible strategies include:

- Native horizontal scrolling.
- Responsive column prioritization.
- Carefully designed stacked presentations.
- Separate mobile presentation where justified.
- Responsive content containers.
- Appropriate overflow boundaries.

Every strategy must preserve the complete underlying information and must not silently discard important data.

---

### 2. Mandatory Preparation and Prerequisites

Before implementation:

1. Read `AGENTS.md`.
2. Read `ROADMAP.md`.
3. Read the approved UI modernization roadmap.
4. Read Phase A completion report and token governance documentation.
5. Read Phase B completion report and primitive contract.
6. Read Phase C completion report and theme architecture documentation.
7. Review unresolved findings and owner decisions.
8. Inspect the current Git status and diff.

Verify:

- Phase A token governance is established.
- Phase B primitive contracts are understood.
- Phase C theme behavior is stable.
- Shared table primitives are identified.
- Existing responsive behavior is documented.

If any prerequisite is blocked in a way that affects responsive work, stop and report it.

Preserve all existing user modifications.

---

### 3. Scope and Boundaries

#### In scope

- Application tables.
- Shared table primitives.
- Data-heavy content containers.
- Formulation result tables.
- Nutrition and ingredient tables.
- Comparison tables.
- Table headers and captions.
- Responsive overflow handling.
- Column sizing and alignment.
- Responsive typography and spacing.
- Responsive empty/loading states.
- Content width and page container behavior.
- Relevant RTL/LTR layout behavior.
- Responsive tests and browser verification.

#### Out of scope

Do not:

- Change scientific data.
- Change numerical values.
- Change unit conversion.
- Change calculation logic.
- Change solver behavior.
- Change sorting semantics.
- Change filtering semantics.
- Change data schemas.
- Change public APIs without approval.
- Redesign the complete application.
- Replace the table library.
- Hide important columns without an explicit, accessible way to inspect them.
- Change the theme architecture.
- Introduce unrelated design-system changes.

This phase is a responsive presentation improvement only.

---

### 4. Step 1 — Build a Complete Table Inventory

Search the application for all table-related implementations.

Inspect:

- Shared table primitives.
- Native HTML tables.
- Third-party table components.
- Data-grid implementations.
- Formulation tables.
- Ingredient tables.
- Nutrient requirement tables.
- Nutrition analysis tables.
- Comparison tables.
- Historical or report tables.
- Responsive table wrappers.

Search for:

- `<table>`.
- `<thead>`.
- `<tbody>`.
- `<th>`.
- `<td>`.
- `overflow-x`.
- `overflow-auto`.
- `min-width`.
- Fixed table widths.
- `white-space: nowrap`.
- Grid-based table substitutes.
- Mobile-only column hiding.
- Horizontal scrolling containers.

For each table, record:


| Field               | Description                                 |
| ------------------- | ------------------------------------------- |
| Table               | Actual name                                 |
| Location            | Source file                                 |
| Purpose             | What the table communicates                 |
| Data shape          | Columns and row structure                   |
| Column count        | Actual count                                |
| Critical columns    | Data that must remain visible or accessible |
| Responsive strategy | Existing behavior                           |
| Overflow behavior   | Existing behavior                           |
| Semantics           | Caption, headers, scopes, relationships     |
| RTL behavior        | Verified or unknown                         |
| Findings            | Identified problems                         |
| Proposed strategy   | Recommended treatment                       |


Do not assume all tables should use the same responsive strategy.

Identify duplicated implementations and shared opportunities without forcing unrelated tables into a common abstraction.

**Deliverable:** A complete table inventory and responsive audit report.

---

### 5. Step 2 — Classify Tables by Information Architecture

Classify each discovered table based on its purpose.

Possible categories:

#### A. Scientific data tables

Examples:

- Nutrient composition.
- Ingredient analysis.
- Nutrient requirements.
- Feed quantities.
- Unit-based measurements.

Requirements:

- Preserve numeric precision.
- Preserve units.
- Preserve column relationships.
- Avoid ambiguous stacked layouts.
- Keep labels understandable.
- Support horizontal comparison.

#### B. Formulation result tables

Requirements:

- Preserve ingredient-to-value relationships.
- Keep quantities and percentages associated with their ingredients.
- Preserve total and summary rows.
- Maintain understandable column headings.
- Ensure users can inspect every relevant result.

#### C. Comparison tables

Requirements:

- Preserve side-by-side relationships.
- Maintain understandable headers.
- Avoid losing the comparison context on mobile.
- Provide a usable alternative when the viewport is too narrow.

#### D. Simple tabular lists

Requirements:

- Maintain semantic table markup where appropriate.
- Avoid unnecessary complexity.
- Use simple responsive overflow handling when sufficient.

#### E. Administrative or metadata tables

Requirements:

- Preserve row identity.
- Keep actions discoverable.
- Avoid clipping action controls.
- Make important metadata available on narrow screens.

Do not classify tables solely by their visual appearance.

Use the meaning of their data and the user's task.

---

### 6. Step 3 — Define Responsive Presentation Rules

Establish a documented decision framework.

For each table, choose the simplest strategy that preserves its information.

#### Strategy A — Native Horizontal Scrolling

Use when:

- Column relationships are important.
- Numeric comparisons are central.
- The table has many columns.
- Stacked layouts would make comparison harder.

Requirements:

- The table remains a real semantic HTML table.
- The scrolling container is limited to the table region.
- The page itself must not gain unintended horizontal overflow.
- Users must be able to scroll horizontally with touch and pointer input.
- Keyboard access must be considered.
- Focus indicators must remain visible.
- Headers and cells must stay aligned.
- The scroll area must not clip important content vertically.

Where appropriate, expose a meaningful accessible label for the scrolling region.

Do not add unnecessary ARIA roles to native tables.

#### Strategy B — Column Prioritization

Use only when the table contains columns that are genuinely secondary at narrower widths.

Requirements:

- Every hidden column must remain accessible through a deliberate interaction or alternative presentation.
- Important scientific values must not disappear silently.
- The user must understand which information is hidden.
- The full dataset must remain available.
- Column priority must be based on actual usage and domain meaning.

Do not hide a column merely because it is difficult to fit.

#### Strategy C — Stacked Presentation

Use only for tables where row-oriented presentation preserves meaning.

Requirements:

- Each value remains associated with its original label.
- Row identity remains clear.
- Numeric values retain units.
- Important relationships remain understandable.
- Screen-reader semantics remain correct.
- The desktop table's meaning is preserved.

Do not convert complex scientific comparison tables into stacked cards if that makes comparisons misleading or difficult.

#### Strategy D — Dedicated Mobile Presentation

Use only when there is a clear user-experience reason.

Requirements:

- Desktop and mobile presentations represent the same underlying data.
- No data is omitted.
- Both presentations remain synchronized.
- Duplicate interactive controls are avoided.
- Accessibility is preserved.
- Tests verify data consistency.

Avoid maintaining two independent implementations of the same dataset.

---

### 7. Step 4 — Audit the FormulationTable and Critical Data Tables

Inspect the previously identified responsive concerns, especially:

- FormulationTable caption.
- Wide formulation tables.
- Numeric columns.
- Ingredient labels.
- Unit labels.
- Total rows.
- Summary information.
- Table-level overflow.
- Small-screen readability.

Verify that:

1. Table captions are meaningful.
2. Column headers accurately describe their values.
3. Numeric columns are consistently aligned.
4. Units are visible and unambiguous.
5. Ingredient names remain readable.
6. Long names do not unexpectedly break the layout.
7. Total rows remain distinguishable.
8. Important values are not clipped.
9. Horizontal scrolling works without moving the entire page.
10. The user can understand the table at narrow widths.

Do not modify the underlying formulation data or calculation logic.

If a presentation issue originates in the data model, report it separately instead of modifying the domain layer.

---

### 8. Step 5 — Normalize Table Semantics

Inspect all in-scope tables for correct HTML semantics.

Verify:

- A meaningful `<caption>` exists where appropriate.
- Column headers use `<th>`.
- Header cells have appropriate `scope`.
- Row headers use correct semantics when applicable.
- Complex headers have understandable relationships.
- Table sections use appropriate elements.
- Empty states do not create misleading table structures.
- Loading states remain understandable.
- Numeric values are not exposed as ambiguous unlabeled content.

Do not add captions that duplicate nearby headings without providing additional context.

Do not replace semantic tables with generic `<div>` structures merely to simplify responsive styling.

If a table genuinely requires a different interaction model, document the rationale.

---

### 9. Step 6 — Responsive Content Containers

Audit the layout surrounding tables and other data-heavy content.

Inspect:

- Main content width.
- Maximum content width.
- Page gutters.
- Nested containers.
- Grid layouts.
- Flex layouts.
- Sidebar/content relationships.
- Cards containing tables.
- Dialogs containing tables.
- Overflow clipping.
- Sticky headers where present.

Use the approved token architecture.

Check whether the existing content-width token and global layout rules are applied consistently.

Previously identified content-width alignment must be verified against the current implementation rather than blindly reapplied.

Ensure:

- Wide tables have enough usable space.
- Narrow screens do not produce global horizontal overflow.
- Content does not become excessively wide on large screens.
- Nested cards do not create multiple confusing scroll areas.
- Responsive padding remains consistent.
- Dialog content remains accessible.
- Sticky elements do not obscure focused content.

Do not redesign the overall page shell.

---

### 10. Step 7 — RTL and LTR Verification

The application must be evaluated in both RTL and LTR contexts where supported.

Inspect:

- Table direction.
- Column alignment.
- Numeric alignment.
- Horizontal scrolling behavior.
- Scroll indicators.
- Overflow boundaries.
- Sticky columns.
- Text truncation.
- Icon positioning.
- Responsive labels.

Do not assume that changing `direction` automatically fixes every table behavior.

Use logical CSS properties where appropriate:

- `margin-inline`.
- `padding-inline`.
- `inset-inline`.
- `border-inline`.
- `text-align` based on actual content meaning.

Do not reverse numeric data ordering unless the data model or established interface convention requires it.

For mixed Arabic/English content, verify that values and units remain understandable.

Record unsupported RTL cases explicitly rather than claiming complete RTL parity.

---

### 11. Step 8 — Improve Responsive Interaction Details

Inspect:

- Horizontal scroll affordances.
- Keyboard scrolling.
- Touch scrolling.
- Focus visibility.
- Sticky headers.
- Sticky columns.
- Expandable rows.
- Column details.
- Table action controls.
- Pagination controls.
- Sorting controls.
- Filter controls.

Verify that:

- Scroll containers can receive keyboard interaction when necessary.
- Focus does not become trapped.
- Controls remain reachable.
- Interactive elements do not overlap.
- Sticky content does not obscure important cells.
- Scroll behavior does not unexpectedly move the page.
- Users can identify when additional horizontal content exists.

Do not introduce decorative scroll indicators that are inaccessible or misleading.

---

### 12. Step 9 — Responsive Testing Matrix

Use the existing testing and browser automation stack.

Do not introduce another framework.

Test representative viewport sizes, including:


| Category      | Width  |
| ------------- | ------ |
| Small mobile  | 320px  |
| Mobile        | 375px  |
| Large mobile  | 430px  |
| Small tablet  | 640px  |
| Tablet        | 768px  |
| Laptop        | 1024px |
| Desktop       | 1280px |
| Large desktop | 1440px |
| Wide desktop  | 1920px |


The matrix is a testing target, not a requirement to add arbitrary breakpoints.

For every critical table, test:

- Initial rendering.
- Horizontal scrolling.
- Header alignment.
- Numeric alignment.
- Long content.
- Empty state.
- Loading state.
- Total rows.
- Interactive controls.
- Focus visibility.
- RTL behavior where supported.
- Light theme.
- Dark theme.

Verify that:

- The document does not overflow horizontally.
- The table region scrolls when intended.
- All important information remains accessible.
- No content is silently removed.
- The page remains usable at small widths.

Test real content, not only short placeholder strings.

---

### 13. Step 10 — Automated Regression Tests

Add or update tests for the responsive behavior.

At minimum, cover:

#### Table semantics

- Caption presence where appropriate.
- Header relationships.
- Correct row and column structure.
- Accessible names for interactive controls.

#### Responsive behavior

- Table container overflow.
- No unintended document-level horizontal overflow.
- Column visibility rules.
- Mobile presentation consistency.
- Long text behavior.
- Numeric cell readability.

#### Data integrity

- All source rows remain represented.
- All required columns remain available.
- Units remain visible.
- Total and summary rows remain present.
- Mobile and desktop views represent identical data.

#### Interaction

- Keyboard scrolling.
- Sorting and filtering where applicable.
- Expand/collapse behavior.
- Action controls.
- Focus visibility.

Do not write tests that simply assert the presence of CSS classes while ignoring the actual responsive outcome.

Do not weaken existing tests.

---

### 14. Step 11 — Browser and Visual Verification

Use the existing browser automation infrastructure where available.

Inspect representative real application routes containing:

- Formulation results.
- Nutrition analysis.
- Ingredient data.
- Requirement data.
- Comparison tables.
- Other identified wide tables.

For each route, inspect:

- Small mobile.
- Standard mobile.
- Tablet.
- Desktop.
- Wide desktop.

Inspect both themes.

Inspect RTL and LTR where supported.

Record:

- Route.
- Table.
- Viewport.
- Theme.
- Direction.
- Observed behavior.
- Issues.
- Verification result.

Look for:

- Clipped columns.
- Misaligned headers.
- Unexpected wrapping.
- Truncated units.
- Overlapping controls.
- Broken scroll boundaries.
- Excessive whitespace.
- Unintended page overflow.
- Sticky-header defects.
- RTL scrolling defects.

Do not claim screenshots or browser tests were completed unless they were actually executed.

If browser automation is unavailable, report the limitation and provide exact manual verification steps.

---

### 15. Step 12 — Preserve Data and Domain Integrity

This is a critical requirement.

For all responsive changes:

- Do not change source data.
- Do not change numeric values.
- Do not round values differently.
- Do not convert units.
- Do not change precision.
- Do not reorder domain data unless the existing presentation already defines that behavior.
- Do not change solver results.
- Do not change nutrient requirements.
- Do not change formulation calculations.
- Do not silently filter columns or rows.

Where mobile and desktop views are both implemented, verify that they derive from the same data source.

If a presentation requires a transformed view, make the transformation deterministic and preserve the original values.

Add regression tests proving that responsive presentation does not change the represented data.

---

### 16. Step 13 — Documentation

Update the existing design-system and application documentation.

Document:

1. Table classification.
2. Responsive strategy selection.
3. Horizontal scrolling rules.
4. Column prioritization rules.
5. Stacked presentation requirements.
6. Mobile-specific presentation requirements.
7. Table semantic requirements.
8. RTL/LTR considerations.
9. Numeric and unit presentation rules.
10. Responsive testing procedures.
11. Known exceptions.
12. Deferred work.

Include a decision guide explaining when to use each responsive strategy.

Use actual application examples.

Do not document patterns that were not implemented.

---

### 17. Step 14 — Verification Gates

Run all relevant existing checks.

At minimum:

- Formatting.
- Linting.
- TypeScript checks.
- UI unit tests.
- Table-specific tests.
- Responsive browser tests.
- Accessibility checks.
- Token validation.
- Production build.
- `git diff --check`.

Verify:

- No domain logic changed.
- No scientific data changed.
- No values or units were lost.
- No important column became inaccessible.
- No unintended document-level horizontal overflow was introduced.
- Existing table APIs remain compatible.
- Theme behavior remains correct.
- RTL/LTR behavior is documented.
- No unrelated application features changed.

Classify every failure:

- New regression.
- Pre-existing baseline failure.
- Environment limitation.
- Unrelated repository issue.

Record exact commands and results.

Do not report unexecuted checks as passing.

---

### 18. Step 15 — Final Diff and Scope Audit

Before completion:

1. Inspect the complete Git diff.
2. Review all table-related changes.
3. Review all responsive CSS changes.
4. Verify data integrity.
5. Verify existing APIs.
6. Verify Phase A token governance.
7. Verify Phase B primitive contracts.
8. Verify Phase C theme behavior.
9. Run `git diff --check`.
10. Confirm unrelated user modifications remain untouched.

Do not commit, push, merge, reset, stash, or switch branches.

---

### 19. Required Deliverables

Create a Phase D completion report under the established documentation location.

#### A. Table Inventory

Include all discovered tables and their classifications.

#### B. Responsive Strategy Matrix

For each table, document:

- Selected strategy.
- Reason.
- Mobile behavior.
- Desktop behavior.
- Data-preservation considerations.
- Accessibility considerations.

#### C. Responsive Implementation Report

For each modified table or layout, document:

- Previous behavior.
- Identified issue.
- Implemented solution.
- Compatibility impact.
- Verification results.

#### D. Data Integrity Report

Explain how the implementation preserves:

- Values.
- Units.
- Precision.
- Row relationships.
- Column relationships.
- Total and summary information.

#### E. Responsive Test Matrix

Record the actual tested viewports, routes, themes, and directions.

#### F. Phase D Completion Report

Include:

- Executive summary.
- Prerequisite verification.
- Tables discovered.
- Tables audited.
- Tables modified.
- Strategies selected.
- Tests executed.
- Browser verification.
- Accessibility findings.
- Known limitations.
- Deferred issues.
- Remaining risks.
- Owner decisions.
- Phase E readiness.

Update:

- `AGENTS.md` with concise responsive table rules and documentation links.
- `ROADMAP.md` with accurate Phase D status and report link.

Do not duplicate the full report inside `AGENTS.md`.

---

### 20. Final Report Format

# Phase D — Responsive Tables & Content Layout

## 1. Status

Choose:

- COMPLETE
- COMPLETE WITH CONDITIONS
- BLOCKED
- INCOMPLETE

## 2. Prerequisite Verification

Explain Phase A, B, and C readiness.

## 3. Table Inventory Summary

Provide actual counts:

- Total tables discovered.
- Tables audited.
- Scientific data tables.
- Formulation tables.
- Comparison tables.
- Administrative tables.
- Tables modified.
- Tables deferred.

## 4. Responsive Strategy Decisions

Use:


| Table | Strategy | Reason | Data Preservation | Status |
| ----- | -------- | ------ | ----------------- | ------ |


## 5. Implemented Changes

List the significant changes.

## 6. Data Integrity

Explain how numerical values, units, precision, and relationships were preserved.

## 7. Accessibility Results

Summarize table semantics, keyboard interaction, and accessibility verification.

## 8. RTL/LTR Results

Explain actual tested behavior and unsupported cases.

## 9. Testing and Verification

Use:


| Check | Exact Command | Result | Notes |
| ----- | ------------- | ------ | ----- |


Use:

- PASS
- FAIL
- BLOCKED
- NOT RUN

## 10. Browser Verification

List actual routes, viewports, themes, and directions tested.

## 11. Documentation

List all created and modified documents.

## 12. Deferred Work and Risks

Explain remaining issues.

## 13. Owner Decisions

List decisions requiring approval.

## 14. Phase E Readiness

Choose:

- READY
- READY WITH CONDITIONS
- NOT READY

Explain the reasoning.

---

### 21. Critical Execution Rules

- Preserve all scientific and domain data.
- Preserve numeric precision and units.
- Never silently discard important information.
- Prefer semantic HTML tables.
- Choose responsive behavior based on information architecture.
- Do not force every table into one responsive pattern.
- Preserve keyboard and screen-reader accessibility.
- Respect Phase A token governance.
- Respect Phase B primitive contracts.
- Respect Phase C theme architecture.
- Preserve existing public APIs.
- Do not introduce unnecessary dependencies.
- Do not weaken tests.
- Preserve existing user changes.
- Document all exceptions.
- Stop when an owner decision is required.
- Do not begin Phase E automatically.

**The expected result is a responsive, accessible, and reliable data-presentation layer that works across mobile, tablet, and desktop without sacrificing scientific accuracy, numerical clarity, or the relationships between table values.**