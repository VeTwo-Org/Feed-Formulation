import { test, expect, type Page } from '@playwright/test';

const ROUTES = [
  { path: '/', heading: 'Build the right ration for every animal.' },
  { path: '/learn', heading: 'Learn feed formulation workflows' },
  {
    path: '/learn/ANIMAL_STATUS?level=standard',
    heading: 'Animal Status Resolution',
  },
  { path: '/Horse', heading: 'Horse' },
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

function collectErrors(page: Page) {
  const errors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (
      text.includes('Hydration failed') ||
      text.includes('hydration-mismatch') ||
      text.includes('react.dev/link/hydration-mismatch')
    ) {
      return;
    }
    errors.push(text);
  });

  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

/** Next.js dev hydrates after networkidle; wait so click handlers attach. */
async function waitForHydration(page: Page) {
  await page.waitForTimeout(1500);
}

for (const viewport of VIEWPORTS) {
  for (const route of ROUTES) {
    test(`visual: ${route.path} @ ${viewport.name}`, async ({ page }, testInfo) => {
      await page.setViewportSize(viewport);
      const errors = collectErrors(page);

      await page.goto(route.path);
      await page.waitForLoadState('networkidle');

      await expect(page.getByRole('heading', { level: 1 })).toContainText(route.heading);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);

      const slug = route.path.replace(/[/?&=]/g, '-');
      await page.screenshot({
        path: testInfo.outputPath(`${slug}-${viewport.name}-light.png`),
        fullPage: true,
      });

      const themeToggle = page.getByLabel(/Switch to dark mode/);
      await expect(themeToggle).toBeVisible();
      await waitForHydration(page);
      await themeToggle.click();
      await expect(page.locator('html')).toHaveClass(/dark/);
      await page.screenshot({
        path: testInfo.outputPath(`${slug}-${viewport.name}-dark.png`),
        fullPage: true,
      });

      expect(errors).toEqual([]);
    });
  }
}

test('learn hub how-to-use cards render with card surfaces', async ({ page }) => {
  await page.goto('/learn');
  await page.waitForLoadState('networkidle');

  const section = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'How to use these guides' }) });

  await expect(section).toBeVisible();

  const card = section.locator('.rounded-2xl').first();
  await expect(card).toBeVisible();

  const background = await card.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(background).not.toBe('rgba(0, 0, 0, 0)');
});

test('mobile navigation opens and navigates to learn', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await waitForHydration(page);

  await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(nav).toBeVisible();

  await nav.getByRole('link', { name: 'Learn', exact: true }).click();
  await expect(page).toHaveURL('/learn');
});

test('workflow level switcher changes the explanation level', async ({ page }) => {
  await page.goto('/learn/ANIMAL_STATUS');
  await page.waitForLoadState('networkidle');
  await waitForHydration(page);

  await page.getByRole('link', { name: 'Standard', exact: true }).click();
  await expect(page).toHaveURL(/\?level=standard/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Animal Status Resolution');
});
