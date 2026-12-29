import {test, expect, type Page} from '@playwright/test';

// The real app on a small and a common phone, with touch, in both languages.
async function register(page: Page) {
  await page.goto('/register');
  await page.locator('#reg-name').fill('Phone learner');
  await page.locator('#reg-email').fill(`phone-${crypto.randomUUID()}@example.test`);
  await page.locator('#reg-password').fill('K0sovoDevOps2026!');
  await page.locator('#reg-submit-btn').click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

for (const [width, height, lang] of [[320, 568, 'sq'], [390, 844, 'en']] as const) {
  test.describe(`${width}px phone, ${lang}`, () => {
    test.use({viewport: {width, height}, hasTouch: true, isMobile: true});
    test.beforeEach(({page}) => page.addInitScript(value => localStorage.setItem('app_lang', value), lang));

    test('every page fits, buttons are large enough to tap and fields do not make an iPhone zoom', async ({page}) => {
      const check = async (path: string) => {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const problems = await page.evaluate(() => {
          const name = (e: Element) => (e.getAttribute('aria-label') || e.textContent || e.id).trim().slice(0, 40);
          const shown = (e: Element) => { const box = e.getBoundingClientRect(); return box.width > 1 && box.height > 1; };
          const controls = [...document.querySelectorAll('a, button, input, textarea, summary')].filter(e => shown(e) && !e.closest('.xterm'));
          return [
            ...controls.filter(e => !e.closest('p') && e.getBoundingClientRect().height < 43.5).map(e => `small: ${name(e)}`),
            ...controls.filter(e => !e.closest('.overflow-x-auto') && e.getBoundingClientRect().right > innerWidth + 1).map(e => `cut off: ${name(e)}`),
            ...controls.filter(e => e.matches('input, textarea') && parseFloat(getComputedStyle(e).fontSize) < 16).map(e => `zooms: ${name(e)}`),
          ];
        });
        expect(problems, path).toEqual([]);
      };
      for (const path of ['/', '/login', '/register', '/forgot-password']) await check(path);
      await register(page);
      for (const path of ['/dashboard', '/module/mod-2', '/account']) await check(path);
    });

    test('the tab bar, the next lesson and the module sections lead where they say', async ({page}) => {
      await register(page);
      const tabs = page.locator('.phone-tabs');
      await expect(tabs).toBeInViewport();
      await page.locator('main a[href="/module/mod-1"]').first().tap();
      await expect(page).toHaveURL(/\/module\/mod-1$/);
      const sections = page.getByRole('group', {name: lang === 'sq' ? 'Pjesët e modulit' : 'Parts of this module'});
      await sections.getByRole('button').nth(1).tap();
      await expect(page.locator('#module-lab')).toBeInViewport();
      // The section buttons stay on screen, also beside the last section.
      await sections.getByRole('button').nth(2).tap();
      await expect(page.locator('#module-tutor')).toBeInViewport();
      await expect(sections).toBeInViewport({ratio: 1});
      // The tab bar must not sit on top of the keyboard while typing.
      await page.locator('#lab-explanation').focus();
      await expect(tabs).toBeHidden();
      await page.locator('#lab-explanation').blur();
      await tabs.getByRole('link').last().tap();
      await expect(page).toHaveURL(/\/account$/);
    });
  });
}

test('the app can be installed on a home screen', async ({page, request}) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await request.get(href!)).json();
  expect(manifest.display).toBe('standalone');
  for (const icon of manifest.icons) {
    const response = await request.get(icon.src);
    expect(response.headers()['content-type'], icon.src).toBe('image/png');
  }
});
