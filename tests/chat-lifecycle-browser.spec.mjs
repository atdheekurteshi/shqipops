import {test,expect} from '@playwright/test';
// Prepared only; actual ModuleView StrictMode/router/language fixture.
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){test.describe(`${viewport.width}px`,()=>{test.use({viewport});test('history retry, pending send lock, cancel and preserved question',async({page})=>{
 let fail=true,release,held=false;
 await page.route('**/api/**',async r=>{const p=new URL(r.request().url()).pathname;
 if(p==='/api/progress')return r.fulfill({json:{progress:[]}});if(p==='/api/submissions')return r.fulfill({json:{submissions:[]}});
 if(p.startsWith('/api/chat/sessions/'))return fail?r.fulfill({status:503,json:{error:'Fixture failure'}}):r.fulfill({json:{sessions:[{id:'s1',title:'Fixture one'},{id:'s2',title:'Fixture two'}]}});
 if(p==='/api/chat/mod-1')return r.fulfill({json:{history:[]}});
 if(p==='/api/chat'){held=true;await new Promise(resolve=>release=resolve);return r.fulfill({json:{answer:'Stale fixture answer',sessionId:'s1'}}).catch(()=>{});}
 return r.fulfill({status:503,json:{error:'Fixture disabled'}});});
 await page.goto(process.env.SHQIPOPS_LEARNING_HARNESS_URL||'http://127.0.0.1:4190');await expect(page.getByRole('alert')).toContainText('not confirmed');fail=false;await page.getByRole('button',{name:'Reload saved chat'}).click();
 const question=page.getByRole('textbox',{name:'Question for AI mentor'});await expect(question).toBeEnabled();await question.fill('Retained fixture question');await page.getByRole('button',{name:'Send question'}).click();await expect.poll(()=>held).toBe(true);await expect(page.getByRole('button',{name:'Reload saved chat'})).toBeDisabled();await page.getByRole('button',{name:'Cancel chat request'}).click();release();await expect(question).toHaveValue('Retained fixture question');await expect(page.getByText('Stale fixture answer',{exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Reload saved chat'}).click();await expect(question).toBeEnabled();
 });});}
