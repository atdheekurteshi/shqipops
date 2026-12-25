import { test, expect } from '@playwright/test';

const first = { id: 'first', name: 'First learner', email: 'first@example.test', role: 'student' };
const second = { id: 'second', name: 'Second learner', email: 'second@example.test', role: 'student' };

for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`sign-out navigation at ${viewport.width}px`, () => {
    test.use({ viewport });
    test('returns home before a logout reply and stays in a newer account after it arrives', async ({ page }) => {
      await page.addInitScript(() => {
        localStorage.setItem('app_lang', 'en');
        localStorage.setItem('shqipops_token', 'first-fixture-token');
      });
      let markEntered;
      let releaseLogout;
      const entered = new Promise(resolve => { markEntered = resolve; });
      const held = new Promise(resolve => { releaseLogout = resolve; });
      await page.route('**/api/**', async route => {
        const path = new URL(route.request().url()).pathname;
        if (path === '/api/auth/me') return route.fulfill({ json: { user: first } });
        if (path === '/api/auth/login') return route.fulfill({ json: { success: true, token: 'second-fixture-token', user: second } });
        if (path === '/api/auth/logout') {
          expect(route.request().headers().authorization).toBe('Bearer first-fixture-token');
          markEntered();
          await held;
          return route.fulfill({ status: 401, json: { error: 'Expired fixture session' } });
        }
        return route.fulfill({ json: {} });
      });
      const base = process.env.SHQIPOPS_UI_URL || 'http://127.0.0.1:4171';
      await page.goto(new URL('/terms', base).href);
      const nav = page.getByRole('navigation');
      try {
        await nav.getByRole('button', { name: 'Logout' }).press('Enter');
        await entered;
        await expect(page).toHaveURL(new URL('/', base).href);
        expect(await page.evaluate(() => localStorage.getItem('shqipops_token'))).toBeNull();

        await nav.getByRole('link', { name: 'Log In', exact: true }).click();
        await page.getByLabel('Email Address').fill(second.email);
        await page.getByLabel('Password').fill('fixture-only');
        await page.getByRole('button', { name: 'Log In', exact: true }).click();
        await expect(page).toHaveURL(/\/dashboard$/);
        await expect(nav.getByRole('button', { name: 'Logout' })).toBeVisible();
        const response = page.waitForResponse(result => new URL(result.url()).pathname === '/api/auth/logout');
        releaseLogout();
        await response;
        await expect(page).toHaveURL(/\/dashboard$/);
        expect(await page.evaluate(() => localStorage.getItem('shqipops_token'))).toBe('second-fixture-token');
      } finally {
        releaseLogout();
      }
    });
  });
}
