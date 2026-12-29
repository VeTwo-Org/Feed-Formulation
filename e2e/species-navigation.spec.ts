import { test, expect } from '@playwright/test';

const SPECIES = [
  { name: 'Horse', shortName: 'Horse', route: '/Horse' },
  { name: 'Dairy', shortName: 'Dairy', route: '/Dairy' },
  { name: 'Beef', shortName: 'Beef', route: '/Beef' },
  { name: 'Sheep', shortName: 'Sheep', route: '/Sheep' },
  { name: 'Goat', shortName: 'Goat', route: '/Goat' },
  { name: 'Rabbit', shortName: 'Rabbit', route: '/Rabbit' },
  { name: 'Poultry — Layer', shortName: 'Layer', route: '/Poultry-Layer' },
  { name: 'Poultry — Broiler', shortName: 'Broiler', route: '/Poultry-Broiler' },
];

function collectConsoleErrors(page: any) {
  const errors: string[] = [];
  page.on('console', (msg: any) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (
        text.includes('Hydration failed') ||
        text.includes('hydration-mismatch') ||
        text.includes('react.dev/link/hydration-mismatch')
      ) {
        return;
      }
      errors.push(text);
    }
  });
  return errors;
}

test.describe('Home page', () => {
  test('loads with correct title and hero content', async ({ page }) => {
    const consoleErrors = collectConsoleErrors(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveTitle('Nutrix');

    // Check hero heading
    await expect(page.getByText('Build the right ration for every animal.')).toBeVisible();

    // Check all species navigation buttons are present
    for (const species of SPECIES) {
      await expect(
        page.getByRole('link', { name: species.shortName || species.name }).first()
      ).toBeVisible();
    }

    // Check no console errors on page load (excluding hydration warnings)
    expect(consoleErrors).toEqual([]);
  });

  test('has theme toggle button', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByLabel(/Switch to (light|dark) mode/)).toBeVisible();
  });
});

test.describe('Species navigation', () => {
  for (const species of SPECIES) {
    test(`navigates to ${species.name} page`, async ({ page }) => {
      const consoleErrors = collectConsoleErrors(page);

      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page
        .getByRole('link', { name: species.shortName || species.name })
        .first()
        .click();
      await expect(page).toHaveURL(species.route);
      await expect(page.getByRole('heading', { name: species.name })).toBeVisible();

      // Check back to all species link works
      await page.getByRole('link', { name: 'All species', exact: true }).click();
      await expect(page).toHaveURL('/');

      // Check no console errors during navigation (excluding hydration warnings)
      expect(consoleErrors).toEqual([]);
    });
  }

  test('species page cards link to other species', async ({ page }) => {
    const consoleErrors = collectConsoleErrors(page);
    await page.goto('/Horse');
    await page.waitForLoadState('networkidle');
    // View page button should link to Horse page itself
    await expect(page.getByRole('link', { name: 'View page' }).first()).toBeVisible();

    // More species section should show other species cards
    await expect(page.getByRole('heading', { name: 'More species' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });
});

test.describe('Dark mode toggle', () => {
  test('defaults to light mode and toggles dark mode', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Light mode is the default
    expect(await page.locator('html').getAttribute('class')).not.toContain('dark');

    // Click theme toggle to switch to dark mode
    await page.getByLabel(/Switch to dark mode/).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Toggle back to light mode
    await page.getByLabel(/Switch to light mode/).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });
});

test.describe('Formulation species chooser and studios', () => {
  test('formulation start page lists every species studio', async ({ page }) => {
    const consoleErrors = collectConsoleErrors(page);

    await page.goto('/formulation');
    await page.waitForLoadState('networkidle');
    await expect(
      page.getByRole('heading', { name: 'Choose a species to formulate' })
    ).toBeVisible();

    for (const species of SPECIES) {
      await expect(
        page.getByRole('link', { name: `Open ${species.name} formulation studio` })
      ).toHaveAttribute('href', `/formulation${species.route}/studio`);
    }

    expect(consoleErrors).toEqual([]);
  });

  for (const species of SPECIES) {
    test(`loads formulation studio for ${species.name}`, async ({ page }) => {
      await page.goto(`/formulation${species.route}/studio`);
      await expect(
        page.getByRole('heading', { name: `${species.name} formulation studio` })
      ).toBeVisible();
    });

    test(`navigates from chooser to ${species.name} studio`, async ({ page }) => {
      await page.goto('/formulation');
      await page.getByRole('link', { name: `Open ${species.name} formulation studio` }).click();
      await expect(page).toHaveURL(`/formulation${species.route}/studio`);
      await expect(
        page.getByRole('heading', { name: `${species.name} formulation studio` })
      ).toBeVisible();
    });

    test(`links from ${species.name} page to its studio`, async ({ page }) => {
      await page.goto(species.route);
      const cta =
        species.route === '/Horse'
          ? page.locator('aside').getByRole('link', { name: 'Start formulation' })
          : page.locator('aside').getByRole('link', { name: 'Open demo workspace' });
      await expect(cta).toHaveAttribute('href', `/formulation${species.route}/studio`);
    });
  }
});

test.describe('No browser errors across all routes', () => {
  const ROUTES = [
    '/',
    '/formulation',
    ...SPECIES.map((s) => s.route),
    ...SPECIES.map((s) => `/formulation${s.route}/studio`),
  ];

  for (const route of ROUTES) {
    test(`no console errors on ${route}`, async ({ page }) => {
      const consoleErrors = collectConsoleErrors(page);
      const pageErrors: string[] = [];
      page.on('pageerror', (err: Error) => {
        pageErrors.push(err.message);
      });

      await page.goto(route);
      await page.waitForLoadState('networkidle');

      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }
});
