import {test, expect, type Page} from '@playwright/test';

// Uses the real server and database, no stand-ins.
const password = 'K0sovoDevOps2026!';
async function register(page: Page) {
  const email = `learner-${crypto.randomUUID()}@example.test`;
  await page.goto('/register');
  await page.locator('#reg-name').fill('Real learner');
  await page.locator('#reg-email').fill(email);
  await page.locator('#reg-password').fill(password);
  await page.locator('#reg-submit-btn').click();
  await expect(page).toHaveURL(/\/dashboard$/);
  return email;
}

for (const viewport of [{width: 1280, height: 900}, {width: 390, height: 844}]) {
  test.describe(`${viewport.width}px`, () => {
    test.use({viewport});
    test.beforeEach(({page}) => page.addInitScript(() => localStorage.setItem('app_lang', localStorage.getItem('app_lang') ?? 'en')));

    test('a learner types a lab submission key by key, submits it, and it is still there after a reload', async ({page}) => {
      await register(page);
      await page.goto('/module/mod-1');
      const repository = page.getByLabel('GitHub Repo URL'), explanation = page.getByLabel('Explain your work');
      // fill() sets the value in one step and hides fields that stop accepting text after the first key.
      await repository.click();
      await page.keyboard.type('https://github.com/learner/lab');
      await explanation.click();
      await page.keyboard.type('Built a pipeline');
      await expect(repository).toHaveValue('https://github.com/learner/lab');
      await expect(explanation).toHaveValue('Built a pipeline');
      await page.getByRole('button', {name: 'Submit Lab for Review'}).click();
      await expect(page.getByText('Status: submitted')).toBeVisible();
      await page.reload();
      await expect(page.getByText('Status: submitted')).toBeVisible();
    });

    test('public pages and the lesson page fit the screen, load nothing from other sites and break no security rule', async ({page}) => {
      const outside: string[] = [], problems: string[] = [];
      page.on('request', request => { if (/^https?:/.test(request.url()) && new URL(request.url()).hostname !== '127.0.0.1') outside.push(request.url()); });
      page.on('console', message => { if (/Content Security Policy/i.test(message.text())) problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
      const check = async (path: string) => {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const wider = await page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main button, main a, main input')]
          .filter(e => { const box = e.getBoundingClientRect(); return box.width > 0 && box.right > innerWidth + 1 && !e.closest('.overflow-x-auto, .xterm'); }).map(e => e.outerHTML.slice(0, 120)));
        expect(wider, path).toEqual([]);
      };
      for (const path of ['/', '/login', '/register', '/forgot-password', '/terms', '/privacy', '/cookies', '/refunds']) await check(path);
      await register(page);
      for (const path of ['/dashboard', '/module/mod-1', '/account']) await check(path);
      expect(outside).toEqual([]);
      expect(problems).toEqual([]);
    });

    test('a learner downloads their data and deletes the account', async ({page}) => {
      const email = await register(page);
      await page.getByRole('navigation').getByTitle('Your account').click();
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: 'Download'}).click()]);
      const chunks: Buffer[] = [];
      for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer);
      expect(JSON.parse(Buffer.concat(chunks).toString()).account.email).toBe(email);

      const confirm = page.getByLabel('Enter your password to confirm'), remove = page.getByRole('button', {name: 'Delete my account'});
      await confirm.fill('wrong-password');
      await remove.click();
      await expect(page.getByRole('alert')).toContainText('not correct');
      await confirm.fill(password);
      await remove.click();
      await expect(page).not.toHaveURL(/\/account$/);
      await page.goto('/login');
      await page.locator('#login-email').fill(email);
      await page.locator('#login-password').fill(password);
      await page.locator('#login-submit-btn').click();
      await expect(page.getByText('The email or password is not correct.')).toBeVisible();
    });
  });
}

test('footer legal links, section links and unknown addresses lead somewhere useful', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('app_lang', 'sq'));
  await page.goto('/login');
  const footer = page.getByRole('contentinfo');
  for (const [link, title] of [['Kushtet e Shërbimit', 'Kushtet e Shërbimit'], ['Politika e Privatësisë', 'Politika e Privatësisë'], ['Politika e Kukive', 'Politika e Kukive'], ['Politika e Rimbursimit', 'Politika e Rimbursimit']]) {
    await footer.getByRole('link', {name: link}).click();
    await expect(page.getByRole('heading', {level: 1, name: title})).toBeInViewport();
  }
  await footer.getByRole('link', {name: 'Çmimet'}).click();
  await expect(page.locator('#pricing')).toBeInViewport();
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', {name: 'Kjo faqe nuk ekziston'})).toBeVisible();
});

test('an incomplete reset link offers a new one; a server without email says so', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('app_lang', 'en'));
  await page.goto('/reset-password');
  await expect(page.getByRole('alert')).toContainText('expired or was already used');
  await page.getByRole('link', {name: 'Request a new link'}).click();
  await page.getByLabel('Email Address').fill('learner@example.test');
  await page.getByRole('button', {name: 'Send the link'}).click();
  await expect(page.getByRole('alert')).toContainText('cannot send emails');
});
