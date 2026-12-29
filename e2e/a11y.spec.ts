import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = [
  '/',
  '/formulation/Horse/studio',
  '/learn',
  '/learn/ANIMAL_STATUS',
  '/login',
  '/signup',
];

for (const theme of ['light', 'dark'] as const) {
  for (const route of routes) {
    test(`a11y ${theme} ${route}`, async ({ page }) => {
      await page.addInitScript((t) => {
        try { localStorage.setItem('theme', t); } catch {}
      }, theme);
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      const serious = results.violations.filter((v) =>
        ['critical', 'serious'].includes(v.impact ?? '')
      );
      expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
    });
  }
}
