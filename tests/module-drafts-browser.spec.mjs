import {test,expect} from '@playwright/test';
// Prepared only: real ModuleView/router/volatile draft-context harness.
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){test.describe(`${viewport.width}px`,()=>{test.use({viewport});test('navigate away, explicit restore, isolated module and discard',async({page})=>{
 await page.route('**/api/**',r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p==='/api/progress'?{progress:[]}:p==='/api/submissions'?{submissions:[]}:{sessions:[]}});});
 await page.goto(process.env.SHQIPOPS_LEARNING_HARNESS_URL||'http://127.0.0.1:4190');
 await page.getByLabel('GitHub Repo URL').fill('https://github.com/fixture/repo');await page.getByLabel('Explain your work').fill('Saved navigation draft');await page.getByLabel('Question for AI mentor').fill('Retained question');
 await page.getByRole('link',{name:'Fixture module two'}).click();await expect(page.getByLabel('Explain your work')).toHaveValue('');
 await page.getByRole('link',{name:'Fixture module one'}).click();await expect(page.getByRole('button',{name:'Restore module draft'})).toBeVisible();await expect(page.getByLabel('Explain your work')).toBeDisabled();await expect(page.getByLabel('Question for AI mentor')).toBeDisabled();await page.getByRole('button',{name:'Restore module draft'}).click();await expect(page.getByLabel('Explain your work')).toHaveValue('Saved navigation draft');await expect(page.getByLabel('Question for AI mentor')).toHaveValue('Retained question');await page.getByLabel('Explain your work').fill('');await page.getByLabel('Explain your work').pressSequentially('New reviewed work');await page.getByLabel('Question for AI mentor').fill('');await page.getByLabel('Question for AI mentor').pressSequentially('Fresh restored question — ë');await page.getByRole('link',{name:'Fixture module two'}).click();await page.getByRole('link',{name:'Fixture module one'}).click();await page.getByRole('button',{name:'Restore module draft'}).click();await expect(page.getByLabel('Explain your work')).toHaveValue('New reviewed work');await expect(page.getByLabel('Question for AI mentor')).toHaveValue('Fresh restored question — ë');
 await page.getByRole('link',{name:'Leave fixture module'}).click();await page.getByRole('link',{name:'Fixture module one'}).click();await page.getByRole('button',{name:'Discard previous module draft'}).click();await expect(page.getByLabel('Explain your work')).toHaveValue('');
 });});}

// Prepared actual-router quiz journey; NOT executed without browser prerequisites.
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){test.describe(`quiz ${viewport.width}px`,()=>{test.use({viewport});test('answers stay submitted, close/reopen resets and navigation retains lab draft',async({page})=>{
 await page.route('**/api/**',r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p==='/api/ai/quiz'?{quiz:Array.from({length:3},(_,i)=>({question:'Fixture question '+i,options:['Answer A'+i,'Answer B'+i,'Answer C'+i,'Answer D'+i],correctAnswer:0,explanation:'Synthetic explanation'}))}:p==='/api/progress'?{progress:[]}:p==='/api/submissions'?{submissions:[]}:{sessions:[]}});});
 await page.goto(process.env.SHQIPOPS_LEARNING_HARNESS_URL||'http://127.0.0.1:4190');
 await page.getByLabel('Explain your work').fill('Quiz navigation retained lab draft');
 const opener=page.getByRole('button',{name:'Take AI Practice Quiz'});
 const quiz=page.getByRole('dialog');
 const close=quiz.getByRole('button',{name:'Close quiz and cancel pending request'});
 await opener.focus();await page.keyboard.press('Enter');
 await expect(quiz).toBeVisible();await expect(close).toBeFocused();
 await expect(quiz.getByRole('button',{name:'Answer A0',exact:true})).toBeVisible();
 await page.keyboard.press('Tab');
 await expect(quiz.getByRole('button',{name:'Answer A0',exact:true})).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(quiz).toHaveCount(0);await expect(opener).toBeFocused();await opener.click();
 for(let i=0;i<3;i++)await quiz.getByRole('button',{name:'Answer A'+i,exact:true}).click();await quiz.getByRole('button',{name:'Submit Quiz',exact:true}).click();await expect(quiz).toContainText('Your Score: 3 / 3');await expect(quiz.getByRole('button',{name:'Answer B0',exact:true})).toBeDisabled();
 await quiz.getByRole('button',{name:'Close',exact:true}).click();await page.getByRole('button',{name:'Take AI Practice Quiz'}).click();await expect(quiz.getByRole('button',{name:'Submit Quiz',exact:true})).toBeDisabled();await expect(quiz.getByRole('button',{name:'Answer A0',exact:true})).toHaveAttribute('aria-pressed','false');await quiz.getByRole('button',{name:'Close quiz and cancel pending request'}).click();
 await page.getByRole('link',{name:'Fixture module two'}).click();await page.getByRole('link',{name:'Fixture module one'}).click();await page.getByRole('button',{name:'Restore module draft'}).click();await expect(page.getByLabel('Explain your work')).toHaveValue('Quiz navigation retained lab draft');await expect(page.getByRole('dialog')).toHaveCount(0);
 });});}

// Prepared rejected-submission revision journey; real browser NOT RUN here.
for(const viewport of [{width:1280,height:900},{width:390,height:844}])test.describe(`revision ${viewport.width}px`,()=>{test.use({viewport});test('rejected feedback remains saved until explicit revision; reload restores saved status',async({page})=>{
 await page.route('**/api/**',route=>{const path=new URL(route.request().url()).pathname;return route.fulfill({json:path==='/api/progress'?{progress:[]}:path==='/api/submissions'?{submissions:[{id:1,module_id:'mod-1',status:'rejected',admin_feedback:'Revise evidence',created_at:'2026-11-19'}]}:{sessions:[]}});});await page.goto(process.env.SHQIPOPS_LEARNING_HARNESS_URL||'http://127.0.0.1:4190');await expect(page.getByText('Revise evidence',{exact:false})).toBeVisible();await page.getByRole('button',{name:'Start a revised submission',exact:true}).click();await expect(page.getByRole('form',{name:'Lab submission',exact:true})).toBeVisible();await expect(page.getByText('Previous submission remains saved.',{exact:false})).toBeVisible();await page.reload();await expect(page.getByRole('button',{name:'Start a revised submission',exact:true})).toBeVisible();
});});
