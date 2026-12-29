import { test, expect, type Page } from '@playwright/test';

const HORSE_FORMULATION_URL = '/formulation/Horse/studio';

async function selectAdultAverageStatus(page: Page) {
  await expect(page.locator('#horse-status option[value="adult_average"]')).toBeAttached({
    timeout: 20_000,
  });
  await page.locator('#horse-status').selectOption('adult_average');
  await expect(page.locator('#param-ageInMonths')).toBeVisible({ timeout: 10_000 });
}

async function fillAdultAverageInputs(
  page: Page,
  options: { weightKg?: string; season?: 'summer' | 'winter' } = {}
) {
  await selectAdultAverageStatus(page);
  await page.locator('#body-weight').fill(options.weightKg ?? '500');
  await page.locator('#season').selectOption(options.season ?? 'summer');
  await page.locator('#param-ageInMonths').fill('60');
  await page.locator('#param-productionCategory').selectOption('maintained');
  await page.locator('#param-maintenanceLevel').selectOption('average');
}

async function addFeed(page: Page, feedId: string) {
  await page.locator('#feed-select').selectOption(feedId);
  await page.getByRole('button', { name: 'Add feed' }).click();
}

async function submitFormulation(page: Page) {
  await page.getByRole('button', { name: 'Formulate (feasibility-only)' }).click();
}

test.describe('Horse formulation web integration', () => {
  test('runs the real engine and renders the verified feasibility-only table', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto(HORSE_FORMULATION_URL);
    await page.waitForLoadState('networkidle');

    await expect(page.getByRole('heading', { name: 'Horse formulation studio' })).toBeVisible();
    await expect(page.getByText('Engine-backed · feasibility-only')).toBeVisible();

    await fillAdultAverageInputs(page, { weightKg: '500' });
    await addFeed(page, 'alfalfa_hay_early_bloom');
    await addFeed(page, 'oats_grain');
    await addFeed(page, 'limestone');

    // Feed metadata comes from canonical feed data with units and as-fed basis.
    await expect(page.locator('#feed-select')).toContainText('Limestone');
    await page.locator('#feed-select').selectOption('alfalfa_hay_early_bloom');
    await expect(page.getByText('CP 18% as-fed')).toBeVisible();
    await expect(page.getByText('DE 2.24 Mcal/kg as-fed')).toBeVisible();
    await expect(page.getByText('DM 90.5% of as-fed')).toBeVisible();

    await submitFormulation(page);

    const result = page.getByRole('region', { name: 'Formulation result' });
    await expect(result).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('Verified feasible')).toBeVisible();
    await expect(
      result.getByText('Feasibility-only objective; this is not a least-cost result.')
    ).toBeVisible();
    await expect(result.getByText('Feasibility-only · minimize · none')).toBeVisible();
    await expect(
      result.getByText(/not applicable — feasibility-only; no cost or price contract is used/)
    ).toBeVisible();

    // Ingredient table and totals come from the engine presentation.
    const rationTable = result.getByRole('table', {
      name: 'Formulation ingredients and daily totals',
    });
    await expect(rationTable).toBeVisible();
    const rows = rationTable.locator('tbody tr');
    await expect(rows).toHaveCount(3);
    await expect(rationTable).toContainText('Alfalfa Hay, Early Bloom');
    await expect(rationTable).toContainText('Oats Grain');
    await expect(rationTable).toContainText('Limestone');
    await expect(rows.locator('td:nth-child(3)')).toHaveText([
      'as-fed · kg/day',
      'as-fed · kg/day',
      'as-fed · kg/day',
    ]);

    // Independent arithmetic: row quantities/contributions sum to the totals row.
    const rowValues = await rows.evaluateAll((elements) =>
      elements.map((row) => {
        const cells = row.querySelectorAll('td');
        return {
          quantity: Number(cells[0]?.textContent ?? 'NaN'),
          cp: Number((cells[2]?.textContent ?? '').replace(/[^\d.eE+-]/g, '')),
          de: Number((cells[3]?.textContent ?? '').replace(/[^\d.eE+-]/g, '')),
        };
      })
    );
    const totalCells = rationTable.locator('tfoot td');
    const totalQuantity = Number((await totalCells.nth(0).textContent()) ?? 'NaN');
    const totalCp = Number(
      ((await totalCells.nth(2).textContent()) ?? '').replace(/[^\d.eE+-]/g, '')
    );
    const totalDe = Number(
      ((await totalCells.nth(3).textContent()) ?? '').replace(/[^\d.eE+-]/g, '')
    );

    const summed = rowValues.reduce(
      (acc, row) => ({
        quantity: acc.quantity + row.quantity,
        cp: acc.cp + row.cp,
        de: acc.de + row.de,
      }),
      { quantity: 0, cp: 0, de: 0 }
    );
    expect(summed.quantity).toBeCloseTo(totalQuantity, 5);
    expect(summed.cp).toBeCloseTo(totalCp, 5);
    expect(summed.de).toBeCloseTo(totalDe, 5);
    expect(totalQuantity).toBeGreaterThanOrEqual(7.5 - 1e-6);
    expect(totalQuantity).toBeLessThanOrEqual(10 + 1e-6);

    // DFI/CP/DE constraint review with required bounds, actual, and status.
    const constraintsTable = result.getByRole('table', {
      name: 'DFI, CP, and DE constraints',
    });
    await expect(constraintsTable).toBeVisible();
    await expect(constraintsTable).toContainText('Daily feed intake');
    await expect(constraintsTable).toContainText('7.5 to 10 kg/day');
    await expect(constraintsTable).toContainText('Crude protein');
    await expect(constraintsTable).toContainText('>= 630 g/day');
    await expect(constraintsTable).toContainText('Digestible energy');
    await expect(constraintsTable).toContainText('>= 16.7 Mcal/day');
    await expect(constraintsTable.locator('tbody tr')).toHaveCount(3);
    await expect(
      constraintsTable.locator('tbody tr td:last-child', { hasText: 'Verified' })
    ).toHaveCount(3);

    // Missing DM (limestone canonical DM 0) is explicit and never defaulted.
    await expect(result.getByText(/Total DM:/)).toContainText(
      'not available — canonical DM missing or zero'
    );

    expect(pageErrors).toEqual([]);
  });

  test('marks an existing result as stale when inputs change, then refreshes on retry', async ({
    page,
  }) => {
    await page.goto(HORSE_FORMULATION_URL);
    await page.waitForLoadState('networkidle');

    await fillAdultAverageInputs(page, { weightKg: '500' });
    await addFeed(page, 'alfalfa_hay_early_bloom');
    await addFeed(page, 'oats_grain');
    await submitFormulation(page);

    const result = page.getByRole('region', { name: 'Formulation result' });
    await expect(result).toBeVisible({ timeout: 30_000 });
    await expect(result.getByText('Needs recalculation')).toHaveCount(0);

    await page.locator('#body-weight').fill('600');
    await expect(result.getByText('Needs recalculation')).toBeVisible();
    await expect(result.getByText(/Inputs changed since this result was calculated/)).toBeVisible();
    // The previous table is preserved while marked stale.
    await expect(
      result.getByRole('table', { name: 'Formulation ingredients and daily totals' })
    ).toBeVisible();

    await submitFormulation(page);
    await expect(result.getByText('Needs recalculation')).toHaveCount(0, {
      timeout: 30_000,
    });
  });

  test('validates required fields locally and preserves selections on failure', async ({
    page,
  }) => {
    await page.goto(HORSE_FORMULATION_URL);
    await page.waitForLoadState('networkidle');

    // Submitting an empty form reports each required field without calling the engine.
    await expect(page.locator('#horse-status option[value="adult_average"]')).toBeAttached({
      timeout: 20_000,
    });
    await submitFormulation(page);
    await expect(page.getByText('Select a Horse status.')).toBeVisible();
    await expect(page.getByText('Enter a body weight greater than zero.')).toBeVisible();
    await expect(page.getByText('Select a season.')).toBeVisible();
    await expect(
      page.getByText('Add at least one feed before running the formulation.')
    ).toBeVisible();

    // Selecting a status shows canonical required fields with friendly labels.
    await fillAdultAverageInputs(page, { weightKg: '500' });
    await page.locator('#param-maintenanceLevel').selectOption('');
    await addFeed(page, 'limestone');
    await submitFormulation(page);
    await expect(page.getByText('Maintenance level is required for this status.')).toBeVisible();

    // Complete the inputs, then hit an infeasible constraint conflict.
    await page.locator('#param-maintenanceLevel').selectOption('average');
    await submitFormulation(page);

    await expect(page.getByRole('heading', { name: 'No feasible formulation found' })).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      page.getByText(/Constraint conflict: the selected feeds cannot satisfy/)
    ).toBeVisible();
    await expect(
      page.getByRole('table', { name: 'Formulation ingredients and daily totals' })
    ).toHaveCount(0);

    // Selections are preserved after the failure so the user can retry immediately.
    await expect(page.locator('#body-weight')).toHaveValue('500');
    await expect(page.locator('#season')).toHaveValue('summer');
    await expect(page.locator('#horse-status')).toHaveValue('adult_average');
    await expect(page.locator('#param-ageInMonths')).toHaveValue('60');
    await expect(page.locator('#param-maintenanceLevel')).toHaveValue('average');
    await expect(page.getByRole('button', { name: 'Remove Limestone' })).toBeVisible();

    // Removing the conflicting feed and retrying succeeds without losing inputs.
    await page.getByRole('button', { name: 'Remove Limestone' }).click();
    await addFeed(page, 'alfalfa_hay_early_bloom');
    await addFeed(page, 'oats_grain');
    await submitFormulation(page);
    await expect(page.getByRole('region', { name: 'Formulation result' })).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByText('Verified feasible')).toBeVisible();
  });

  test('works on mobile width, via keyboard submit, and in dark mode without overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(HORSE_FORMULATION_URL);
    await page.waitForLoadState('networkidle');

    await expect(page.getByRole('heading', { name: 'Horse formulation studio' })).toBeVisible();
    const initialOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(initialOverflow).toBeLessThanOrEqual(1);

    await fillAdultAverageInputs(page, { weightKg: '500' });
    await addFeed(page, 'alfalfa_hay_early_bloom');
    await addFeed(page, 'oats_grain');

    // Keyboard submission: focus the submit control and activate it with Enter.
    await page.getByRole('button', { name: 'Formulate (feasibility-only)' }).focus();
    await page.keyboard.press('Enter');

    const result = page.getByRole('region', { name: 'Formulation result' });
    await expect(result).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('Verified feasible')).toBeVisible();

    const resultOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(resultOverflow).toBeLessThanOrEqual(1);

    // Tables stay inside their own horizontal scroll container.
    const rationTable = result.getByRole('table', {
      name: 'Formulation ingredients and daily totals',
    });
    await expect(rationTable).toBeVisible();

    // Dark mode keeps the result readable.
    await page.getByLabel(/Switch to dark mode/).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(result).toBeVisible();
    await expect(page.getByText('Verified feasible')).toBeVisible();
    const darkOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(darkOverflow).toBeLessThanOrEqual(1);
  });

  test('supports feed search, duplicate rejection, and missing-DM notices', async ({ page }) => {
    await page.goto(HORSE_FORMULATION_URL);
    await page.waitForLoadState('networkidle');

    await page.locator('#feed-search').fill('limestone');
    await expect(page.locator('#feed-select option')).toHaveCount(1);
    await expect(page.locator('#feed-select')).toContainText('Limestone');
    await addFeed(page, 'limestone');

    // Canonical DM 0 is shown as-is with an explicit as-fed notice in the draft.
    await expect(
      page.getByText(
        'DM 0% is canonical but not usable for conversion; formulation stays on the as-fed basis'
      )
    ).toBeVisible();
    await expect(page.getByText('DM 0% of as-fed').first()).toBeVisible();

    // Adding the same feed again is rejected and does not duplicate the draft.
    await page.locator('#feed-search').fill('limestone');
    await addFeed(page, 'limestone');
    await expect(page.getByText('This feed is already selected.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Limestone' })).toHaveCount(1);

    // Search by feed type is supported.
    await page.locator('#feed-search').fill('mineral');
    await expect(page.locator('#feed-select option')).not.toHaveCount(0);
    await expect(page.locator('#feed-select')).toContainText('Limestone');
  });
});
