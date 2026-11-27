import {test,expect} from '@playwright/test';
const old={id:'first',name:'First',email:'first@example.test',role:'student'};
for(const viewport of [{width:1280,height:900},{width:390,height:844}])test.describe(`${viewport.width}px`,()=>{
 test.use({viewport});
 test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('shqipops_token','old-token'));});
 test('late refresh cannot replace new login; account switch resets private screen state',async({page})=>{
  let release:any,started:any;const entered=new Promise(r=>started=r);await page.route('**/api/auth/me',async route=>{started();await new Promise<void>(r=>release=r);await route.fulfill({json:{user:old}});});
  // Serve session-lifecycle-harness.js in local HTML containing <div id="root">.
  await page.goto(process.env.SHQIPOPS_SESSION_HARNESS_URL||'http://127.0.0.1:4196');await entered;await page.getByRole('button',{name:'Second fixture login',exact:true}).click();release();await expect(page.getByRole('status')).toHaveText('second');expect(await page.evaluate(()=>localStorage.getItem('shqipops_token'))).toBe('new-token');await expect(page.getByLabel('Private workspace draft')).toHaveValue('');
 });
 test('late old401 and pending logout cannot remove new login or preserve old draft',async({page})=>{
  await page.route('**/api/auth/me',r=>r.fulfill({json:{user:old}}));let release:any,started:any;const entered=new Promise(r=>started=r);await page.route('**/api/probe',async r=>{started();await new Promise<void>(resolve=>release=resolve);await r.fulfill({status:401,json:{error:'expired'}});});
  await page.goto(process.env.SHQIPOPS_SESSION_HARNESS_URL||'http://127.0.0.1:4196');await expect(page.getByRole('status')).toHaveText('first');await page.getByLabel('Private workspace draft').fill('First account draft');await page.getByRole('button',{name:'Probe fixture',exact:true}).click();await entered;await page.getByRole('button',{name:'Second fixture login',exact:true}).click();release();await expect(page.getByLabel('Private workspace draft')).toHaveValue('');expect(await page.evaluate(()=>localStorage.getItem('shqipops_token'))).toBe('new-token');
  let finish:any,logoutStarted:any;const logoutEntered=new Promise<void>(resolve=>logoutStarted=resolve);await page.route('**/api/auth/logout',async r=>{logoutStarted();await new Promise<void>(done=>finish=done);await r.fulfill({json:{success:true}});});await page.getByRole('button',{name:'Sign out fixture',exact:true}).click();await logoutEntered;await expect(page.getByRole('status')).toHaveText('Signed out');await page.getByRole('button',{name:'Second fixture login',exact:true}).click();finish();await expect(page.getByRole('status')).toHaveText('second');expect(await page.evaluate(()=>localStorage.getItem('shqipops_token'))).toBe('new-token');
 });
});
