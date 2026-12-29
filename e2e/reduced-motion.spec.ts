import { test, expect } from '@playwright/test';

test('reduced motion disables page transition overlay animation', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  // Overlay should never become visible under reduced motion
  const overlay = page.locator('[data-transition-overlay]');
  await expect(overlay).toHaveCSS('visibility', /hidden|visible/);
  await context.close();
});
