import {test,expect} from '@playwright/test';
// Prepared only, against the real ModuleView StrictMode/router fixture.
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){test.describe(`${viewport.width}px`,()=>{test.use({viewport});test('quiz failure/retry/close and draft-change pre-review',async({page})=>{
 let fail=true,release,held=false,quizRequests=0;
 await page.route('**/api/**',async r=>{const p=new URL(r.request().url()).pathname;
 if(p==='/api/progress')return r.fulfill({json:{progress:[]}});if(p==='/api/submissions')return r.fulfill({json:{submissions:[]}});if(p.startsWith('/api/chat/sessions'))return r.fulfill({json:{sessions:[]}});
 if(p==='/api/ai/quiz'){quizRequests++;if(fail)return r.fulfill({status:503,json:{error:'Disabled fixture'}});held=true;await new Promise(resolve=>release=resolve);return r.fulfill({json:{quiz:Array.from({length:3},()=>({question:'Fixture Q',options:['A','B','C','D'],correctAnswer:0,explanation:'Fixture reason'}))}}).catch(()=>{});}
 return r.fulfill({status:503,json:{error:'Fixture disabled'}});});
 await page.goto(process.env.SHQIPOPS_LEARNING_HARNESS_URL||'http://127.0.0.1:4190');
 const open=page.getByRole('button',{name:'Take AI Practice Quiz'});
 const close=page.getByRole('button',{name:'Close quiz and cancel pending request'});
 await open.click();await expect(page.getByRole('alert')).toContainText('could not be loaded');
 await close.click();await expect(page.getByRole('dialog')).toHaveCount(0);
 expect(quizRequests).toBe(1);
 await expect(open).toBeFocused();await open.press('Enter');
 await expect(page.getByRole('alert')).toContainText('could not be loaded');
 expect(quizRequests).toBe(2);
 fail=false;await page.getByRole('button',{name:'Retry quiz'}).press('Enter');
 await expect.poll(()=>held).toBe(true);expect(quizRequests).toBe(3);
 await close.click();release();await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.getByLabel('Explain your work').fill('Fixture draft');await page.getByRole('button',{name:'Run AI Pre-Review Audit'}).click();await expect(page.getByRole('alert')).toContainText('not confirmed');await expect(page.getByLabel('Explain your work')).toHaveValue('Fixture draft');
 });});}
