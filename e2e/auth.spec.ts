import { test, expect } from '@playwright/test';

const AUTH_PAGES = [
  { path: '/login', heading: 'Welcome back' },
  { path: '/signup', heading: 'Create an account' },
];

test.describe('Auth pages', () => {
  for (const { path, heading } of AUTH_PAGES) {
    test(`${path} has a working back-to-home button and fits the viewport`, async ({ page }) => {
      // Skip the page-transition timeline so navigation isn't coupled to rAF ticks.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await page.waitForLoadState('networkidle');

      await expect(page.getByRole('heading', { name: heading })).toBeVisible();

      const homeButton = page.getByRole('link', {
        name: 'Back to home',
        exact: true,
      });
      await expect(homeButton).toBeVisible();

      const fitsViewport = await page.evaluate(
        () => document.documentElement.scrollHeight <= window.innerHeight
      );
      expect(fitsViewport).toBe(true);

      await homeButton.click();
      // Allow a cold dev-server compile of `/` plus the page transition.
      await expect(page).toHaveURL('/', { timeout: 20_000 });
      await expect(page).toHaveTitle('Nutrix', { timeout: 20_000 });
    });
  }

  test('signup terms text flows as one readable paragraph', async ({ page }) => {
    await page.goto('/signup');
    await page.waitForLoadState('networkidle');

    const termsLabel = page.locator('label[for="terms"]');
    await expect(termsLabel).toBeVisible();

    const labelStyle = await termsLabel.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        display: style.display,
        whiteSpace: style.whiteSpace,
        height: el.getBoundingClientRect().height,
      };
    });
    expect(labelStyle.display).toBe('block');
    expect(labelStyle.height).toBeLessThan(60);

    await expect(termsLabel).toContainText('I agree to the Terms of Service and Privacy Policy');
    await expect(page.locator('label[for="terms"] a')).toHaveCount(2);
  });

  test('signup visual panel has no quote overlay', async ({ page }) => {
    await page.goto('/signup');
    await page.waitForLoadState('networkidle');

    await expect(
      page.getByText('From eight species to one defensible feed programme.')
    ).toHaveCount(0);
    await expect(page.getByText('Nutrix — open formulation learning platform')).toHaveCount(0);
  });

  for (const { path, heading } of AUTH_PAGES) {
    test(`${path} is OAuth-only with provider buttons`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('networkidle');

      await expect(page.getByRole('heading', { name: heading })).toBeVisible();

      // No password/email/full-name inputs remain inside the auth experience.
      await expect(page.locator('main input')).toHaveCount(0);
      await expect(page.locator('main').getByText('Full name')).toHaveCount(0);
      await expect(page.locator('main').getByText('Email address')).toHaveCount(0);
      await expect(page.locator('main').getByText('Password')).toHaveCount(0);

      // OAuth providers are the only authentication path.
      await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue with Meta' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue with Apple' })).toBeVisible();
    });
  }

  test('signup requires terms agreement before OAuth providers are enabled', async ({ page }) => {
    await page.goto('/signup');
    await page.waitForLoadState('networkidle');

    const google = page.getByRole('button', { name: 'Continue with Google' });
    await expect(google).toBeDisabled();

    await page.locator('#terms').click();
    await expect(google).toBeEnabled();
  });

  test('auth pages blend the VeTwo watermark into the correct upper corner', async ({ page }) => {
    const checks = [
      { path: '/signup', side: 'left' as const },
      { path: '/login', side: 'right' as const },
    ];

    for (const { path, side } of checks) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');

      const watermark = page.locator('[data-auth-watermark]');
      await expect(watermark).toHaveCount(1);
      await expect(watermark).toBeVisible();
      await expect(watermark.locator('img')).toBeVisible();

      const geometry = await watermark.evaluate((el) => {
        const computed = window.getComputedStyle(el);
        const panel = el.parentElement;
        if (!panel) throw new Error('Watermark must live inside the visual panel');
        const watermarkBox = el.getBoundingClientRect();
        const panelBox = panel.getBoundingClientRect();
        return {
          opacity: computed.opacity,
          mixBlendMode: computed.mixBlendMode,
          leftGap: watermarkBox.left - panelBox.left,
          rightGap: panelBox.right - watermarkBox.right,
          topGap: watermarkBox.top - panelBox.top,
        };
      });
      expect(Number(geometry.opacity)).toBeLessThanOrEqual(0.3);
      expect(geometry.mixBlendMode).toBe('screen');
      expect(geometry.topGap).toBeLessThanOrEqual(40);
      if (side === 'left') {
        expect(geometry.leftGap).toBeLessThanOrEqual(40);
        expect(geometry.leftGap).toBeLessThan(geometry.rightGap);
      } else {
        expect(geometry.rightGap).toBeLessThanOrEqual(40);
        expect(geometry.rightGap).toBeLessThan(geometry.leftGap);
      }
    }
  });
});
