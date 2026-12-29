---
name: webapp-testing
description: Tests local web applications using Python Playwright, including functional behavior, accessibility, responsive layouts, visual rendering, browser errors, and API integration. Supports VeTwo projects while preserving their existing architecture, test conventions, and security boundaries.
license: Complete terms in LICENSE.txt
---

# Web Application Testing

## Purpose

Use this skill to verify that web applications behave correctly in a real browser.

The default approach is to write focused Python Playwright scripts that inspect rendered pages, perform realistic user interactions, and verify observable outcomes.

Testing must establish what the application actually does, not merely what its source code appears to do.

Supported testing activities include:

- Page rendering and navigation
- Forms, buttons, dialogs, menus, tabs, and interactive components
- Authentication and authorization flows when a safe test environment is available
- API-backed data loading and error handling
- Responsive layouts and mobile navigation
- Accessibility and keyboard interaction checks
- Light and dark themes when supported
- Arabic content, bidirectional text, and RTL layouts
- Browser console errors and failed network requests
- Screenshots and visual regression evidence
- Loading, empty, success, and error states

## 1. Testing Principles

### Test observable behavior

- Prefer assertions against the rendered interface and user-visible outcomes.
- Use accessible roles, labels, and meaningful text to locate elements.
- Verify that actions produce the expected state change.
- Distinguish a visible element from a genuinely functional element.
- Do not treat successful navigation alone as proof that a page works.
- Do not infer backend correctness from a successful frontend render.

### Preserve the project

Before introducing tests or modifying test infrastructure:

1. Inspect the repository structure and relevant package scripts.
2. Identify the framework, package manager, existing test runner, and available browser tooling.
3. Reuse existing conventions and dependencies whenever practical.
4. Keep browser automation separate from application code unless the repository explicitly requires integrated tests.
5. Avoid unrelated refactors, dependency upgrades, or changes to production behavior.

Use the repository's actual package manager and scripts. Do not assume npm, pnpm, Yarn, or Bun without checking.

### Report evidence honestly

- Run the tests before reporting them as passing.
- Distinguish tests that passed, failed, were skipped, or could not run.
- Report environment limitations explicitly.
- Do not fabricate screenshots, test results, API responses, or browser observations.
- When a failure is found, preserve enough evidence to reproduce it.

## 2. Browser Automation Approach

Use native Python Playwright scripts by default when testing local web applications through this skill.

Prefer the synchronous API for straightforward automation:

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)

    try:
        page = browser.new_page()
        page.goto("http://localhost:3000")
        page.wait_for_load_state("networkidle")

        assert page.title()

    finally:
        browser.close()
```

Adapt the URL, assertions, and wait strategy to the actual application.

For applications that continuously poll, stream telemetry, or maintain persistent connections, `networkidle` may never occur. Use an appropriate readiness condition, such as a visible page landmark, completed navigation, or a known API response. Do not add arbitrary long delays when a deterministic condition is available.

Use other browser engines only when the project or requested coverage requires them.

## 3. Server Lifecycle

The bundled helper `scripts/with_server.py` can manage local application servers.

**Always run the helper with `--help` before using it.**

Example for one server:

```bash
python scripts/with_server.py \
  --server "pnpm dev" \
  --port 3000 \
  -- python test_webapp.py
```

Example for separate backend and frontend servers:

```bash
python scripts/with_server.py \
  --server "python server.py" --port 8000 \
  --server "pnpm dev" --port 3000 \
  -- python test_webapp.py
```

These commands are examples only. Use the repository's actual startup commands and ports, and confirm that the helper supports the required configuration.

Operational rules:

- Determine whether a server is already running before starting another.
- Avoid conflicting ports and duplicate application processes.
- Use the helper as a black box unless its documented interface is insufficient.
- Do not inspect its source before trying `--help`.
- Read the source only when a specific unresolved limitation makes that necessary.
- Do not terminate unrelated user processes.
- Keep test data, credentials, and environment configuration isolated from production.

If the helper is unavailable or incompatible with the repository, use a documented alternative and explain the deviation.

## 4. Reconnaissance Before Interaction

For dynamic applications, inspect the rendered page before designing the test.

Recommended sequence:

1. Navigate to the target route.
2. Wait for the application's appropriate readiness condition.
3. Inspect the page title, visible landmarks, accessible names, and relevant DOM.
4. Capture a screenshot when visual context will help.
5. Identify stable selectors from the actual rendered interface.
6. Perform the intended interaction.
7. Assert the resulting state.

Example:

```python
page.goto("http://localhost:3000")
page.wait_for_load_state("networkidle")

page.screenshot(
    path="/tmp/ve-two-page.png",
    full_page=True,
)

heading = page.get_by_role("heading", level=1)
assert heading.is_visible()
```

If a page never reaches network idle, replace that wait with a reliable application-specific readiness check.

For static HTML, inspect the file directly first and use `file://` only when the page's behavior and resource loading permit it.

Do not guess selectors from screenshots alone when accessible roles, labels, or DOM inspection can establish a more reliable selector.

## 5. Selector Strategy

Prefer selectors in this order when appropriate:

1. Accessible role and accessible name.
2. Associated label or placeholder when it accurately identifies a field.
3. Stable, intentionally provided test IDs.
4. Stable application-specific CSS selectors.
5. DOM structure or positional selectors only as a last resort.

Examples:

```python
page.get_by_role("button", name="Save")
page.get_by_role("link", name="Documentation")
page.get_by_label("Email")
page.get_by_test_id("project-search")
```

Rules:

- Avoid brittle selectors based on generated class names.
- Avoid selecting an element by its position when a semantic selector is available.
- Use exact matching when multiple similar elements could cause ambiguity.
- Assert uniqueness where selecting the wrong element could conceal a defect.
- Prefer accessible selectors because they encourage interfaces that are easier to operate and test.

Do not add test IDs throughout the application merely to avoid understanding its accessible interface.

## 6. Functional Test Coverage

Choose coverage based on the actual feature and its risk.

### Navigation

Verify:

- Primary navigation destinations.
- Internal links and route transitions.
- Browser back and forward behavior where relevant.
- Unknown routes and not-found pages.
- Active navigation state when supported.
- Mobile navigation opening, closing, and route selection.

### Forms

Verify:

- Required-field validation.
- Valid and invalid input.
- Submission feedback.
- Loading and disabled states.
- Server-side validation errors.
- Duplicate submission prevention where required.
- Preservation of user input after recoverable failures.

### Interactive components

Verify the actual behavior of relevant:

- Buttons and links.
- Tabs and accordions.
- Dialogs and popovers.
- Dropdowns and command menus.
- Search and filtering.
- Sorting, pagination, and table interactions.
- Theme controls.
- Copy and download actions.

A control that merely looks clickable does not pass its functional test.

### Data-driven interfaces

When an interface displays API-backed information:

- Confirm that the expected request occurs.
- Verify that returned data appears in the correct location.
- Check loading, empty, and error states.
- Confirm that unavailable or malformed data does not crash the page.
- Verify units, labels, and status indicators when applicable.
- Distinguish fixture-based tests from tests against a real service.

Use deterministic fixtures or mocked responses for isolated frontend tests. Use a controlled test environment for integration tests.

Do not silently replace failed API calls with fabricated data just to make a screenshot look complete.

## 7. API and Network Verification

Observe relevant browser requests and responses when API behavior is part of the test.

Example:

```python
with page.expect_response(
    lambda response: "/api/projects" in response.url
) as response_info:
    page.get_by_role("link", name="Projects").click()

response = response_info.value
assert response.ok
```

Adapt the triggering action and endpoint to the actual application. If the request occurs during initial navigation, register the expectation before navigating or observe the request separately.

Check for:

- Unexpected failed requests.
- Incorrect response status codes.
- Failed JavaScript bundles or stylesheets.
- CORS and connectivity errors.
- Requests to unexpected origins.
- Repeated requests that indicate a potential rendering or state-management defect.

Do not treat every failed request as a product defect without context. A blocked third-party analytics request may be unrelated to the feature under test; document the distinction.

Never expose API keys, access tokens, cookies, session identifiers, or other secrets in logs, screenshots, reports, or committed test fixtures.

## 8. Browser Diagnostics

Capture console errors and relevant page errors when diagnosing application behavior.

Example:

```python
console_errors = []
page_errors = []

page.on(
    "console",
    lambda message: console_errors.append(message.text)
    if message.type == "error"
    else None,
)

page.on("pageerror", lambda error: page_errors.append(str(error)))

page.goto("http://localhost:3000")
page.wait_for_load_state("networkidle")

assert not page_errors, f"Uncaught page errors: {page_errors}"
```

Register listeners before navigation so initialization errors are not missed.

Do not automatically fail every test because the console contains a warning or an unrelated known error. Define assertions according to severity and scope, and report relevant exceptions.

When investigating a failure, preserve:

- The failing route.
- The interaction sequence.
- The assertion that failed.
- Relevant sanitized console or network information.
- A screenshot when it clarifies the problem.

## 9. Visual and Responsive Verification

Capture screenshots at representative viewport sizes when layout quality is part of the task.

At minimum, consider:

- A desktop viewport.
- A tablet or intermediate viewport when relevant.
- A narrow mobile viewport.

Check for:

- Horizontal overflow.
- Clipped content.
- Overlapping components.
- Unreadable text.
- Broken image or font loading.
- Incorrect stacking and spacing.
- Dialogs or menus extending outside the viewport.
- Inconsistent alignment and unexpected layout shifts.

Example:

```python
page.set_viewport_size({"width": 390, "height": 844})
page.reload()
page.wait_for_load_state("networkidle")

assert page.locator("body").is_visible()
```

A visible body is only a baseline assertion. Add checks for the actual navigation, content, and layout requirements.

For visual regression tests:

- Use deterministic data and stable rendering conditions.
- Disable or account for nondeterministic animations when appropriate.
- Wait for fonts and relevant images to load.
- Avoid relying on exact full-page pixel equality when dynamic content makes it unreliable.
- Compare against an approved baseline, not an invented expectation.
- Keep screenshots in the repository's designated artifact location when one exists.

Screenshots are evidence, not proof that functionality or accessibility is correct.

## 10. Accessibility and Keyboard Interaction

Include practical accessibility checks in browser tests when relevant.

Verify:

- Primary controls have meaningful accessible names.
- Form fields have labels or equivalent accessible descriptions.
- Keyboard users can reach interactive controls.
- Focus indicators are visible.
- Dialogs and menus support expected keyboard interactions.
- Focus is managed appropriately when dialogs open and close.
- Errors are associated with the relevant fields.
- Status messages are exposed accessibly where required.
- Text and interactive controls remain usable at narrow viewport widths.

Use automated accessibility tooling already present in the repository when available. Do not install a new dependency without a clear need.

A few Playwright assertions do not establish complete WCAG compliance. Report the scope of accessibility checks honestly.

## 11. VeTwo-Specific Verification

For VeTwo-branded applications, add the following checks when relevant to the feature being tested.

### Brand and design consistency

- Confirm that approved VeTwo colors and fonts are applied.
- Verify that shared components use the project's established design tokens.
- Check that the official logo renders without distortion.
- Ensure interactive states are distinguishable.
- Verify that the interface does not accidentally inherit an unrelated preset theme's branding.

Do not hard-code brand-specific assertions into generic tests for unrelated applications. Apply this section only to VeTwo-branded targets.

### Arabic and RTL

When Arabic content or RTL support is in scope:

- Verify that the document or relevant region uses the intended language and direction.
- Check navigation, forms, dialogs, and text alignment in RTL mode.
- Verify that mixed Arabic-English text, code, URLs, and numeric values remain readable.
- Check that icons, directional controls, and layout spacing are appropriate for the active direction.
- Ensure switching languages does not lose the current route or essential state when preservation is expected.

Prefer logical CSS properties and existing localization mechanisms. Do not assume that applying `direction: rtl` to the root alone guarantees a correct RTL interface.

### Technical and veterinary data

For relevant scientific, engineering, or veterinary interfaces:

- Verify displayed units and labels.
- Confirm that data values correspond to the response or fixture used in the test.
- Check missing, invalid, or unavailable measurements.
- Ensure warning and error states include text or another non-color indicator.
- Do not invent scientific values or claim that a calculation is correct solely because the UI renders a result.

Use dedicated calculation tests or trusted expected values when numerical correctness is part of the requirement.

## 12. Security and Test Data

Use only authorized test environments and test accounts.

- Never run destructive tests against production by default.
- Never place real credentials in test source code.
- Do not print sensitive cookies, tokens, or authorization headers.
- Do not bypass authentication or authorization checks to make a test pass.
- Avoid using real customer, farm, or veterinary records when synthetic fixtures are sufficient.
- Confirm that test cleanup cannot delete user-owned data.
- Keep test artifacts free of unnecessary personal or confidential information.
- Do not weaken application security controls to accommodate a test.

If a test requires destructive actions, privileged access, or changes to persistent data, establish an isolated environment and a safe cleanup strategy first.

## 13. Test Organization and Reliability

Keep tests focused, deterministic, and maintainable.

- Use descriptive test names and assertions.
- Reuse small helpers when they eliminate genuine duplication.
- Keep test setup separate from application behavior.
- Prefer explicit waits over arbitrary sleeps.
- Avoid excessive retries that conceal intermittent defects.
- Use unique fixture data when tests can run concurrently.
- Close browser contexts and browsers reliably.
- Preserve the existing test runner and conventions unless a change is justified.

For larger suites, separate coverage into useful layers:

1. Smoke tests for critical routes and initial rendering.
2. Functional tests for user interactions.
3. Integration tests for API-backed behavior.
4. Visual and responsive checks for layout-sensitive features.
5. Accessibility and security-oriented checks where applicable.

Do not attempt to test every possible combination in a single browser script. Choose coverage proportional to the feature's complexity and risk.

## 14. Final Verification Report

After testing, provide a concise evidence-based report that includes:

- Target application and routes tested.
- Browser and viewport configurations used.
- Test scenarios and their outcomes.
- Failures and relevant sanitized diagnostics.
- Screenshots or artifact locations, if actually generated.
- Checks that could not be performed and why.
- Remaining risks or limitations.

Clearly distinguish:

- **Passed:** The assertion ran and succeeded.
- **Failed:** The assertion ran and exposed a defect.
- **Blocked:** The test could not run because of an environmental or dependency limitation.
- **Not tested:** The behavior was outside the executed coverage.

Never report an entire application as fully verified based on a successful smoke test.

## 15. Final Rules

1. Use the bundled server helper as a documented black box; run `--help` first.
2. Inspect dynamic applications after an appropriate readiness condition.
3. Prefer semantic selectors and observable assertions.
4. Test actual behavior rather than appearance alone.
5. Preserve the existing project architecture and test conventions.
6. Protect credentials, user data, and production systems.
7. Treat screenshots as supporting evidence, not a substitute for functional tests.
8. Verify RTL, design tokens, and scientific data only when relevant to the target.
9. Report only tests and observations that actually occurred.
10. Leave the application and repository in a predictable state after testing.
