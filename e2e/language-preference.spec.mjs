import { test, expect } from '@playwright/test';

for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`public language recovery at ${viewport.width}px`, () => {
    test.use({ viewport });
    test('invalid preference recovers on entry and a new choice persists after reload', async ({ page }) => {
      await page.addInitScript(() => {
        if (localStorage.getItem('app_lang') === null) localStorage.setItem('app_lang', 'unsupported');
      });
      await page.route('**/api/**', route => route.abort());
      await page.goto(process.env.SHQIPOPS_UI_URL || 'http://127.0.0.1:4171');
      const nav = page.getByRole('navigation');
      const toggle = nav.getByRole('button', { name: 'Toggle language' });
      await expect(nav.getByRole('link', { name: 'Log In', exact: true })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await toggle.press('Enter');
      await expect(nav.getByRole('link', { name: 'Kyçu', exact: true })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'sq');
      await page.reload();
      await expect(nav.getByRole('link', { name: 'Kyçu', exact: true })).toBeVisible();
      await nav.getByRole('link', { name: 'Kyçu', exact: true }).click();
      await expect(page).toHaveURL(/\/login(?:[?#].*)?$/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'sq');
    });
  });
}
