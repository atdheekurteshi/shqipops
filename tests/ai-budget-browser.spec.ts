import {test,expect} from '@playwright/test';
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 test.describe(`${viewport.width}px`,()=>{
 test.use({viewport});
 test('quota denial keeps question and reports error; explicit retry accepts answer',async({page})=>{
  await page.route('https://**/*',r=>r.abort());
  await page.addInitScript(()=>localStorage.setItem('shqipops_token','local-ui-fixture'));
  let blocked=true;
  await page.route('**/api/**',async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/api/auth/me')return route.fulfill({json:{user:{id:1,name:'Fixture',email:'fixture@example.invalid',role:'student',is_contributor:0}}});
   if(path==='/api/progress')return route.fulfill({json:{progress:[]}});
   if(path==='/api/submissions')return route.fulfill({json:{submissions:[]}});
   if(path==='/api/chat/sessions/mod-1')return route.fulfill({json:{sessions:[]}});
   if(path==='/api/chat')return blocked?route.fulfill({status:429,json:{code:'AI_LIMIT_REACHED',error:'Daily AI usage limit reached.'}}):route.fulfill({json:{answer:'Fixture tutor answer',sessionId:'fixture-session'}});
   return route.fulfill({status:503,json:{error:'Fixture disabled'}});
  });
  await page.goto((process.env.SHQIPOPS_UI_URL || 'http://127.0.0.1:4173')+'/module/mod-1');
  const question=page.getByPlaceholder(/Ask a question about this module|Bëj një pyetje rreth këtij moduli/);
  await question.fill('Keep my fixture question');await question.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Daily AI usage limit reached');await expect(question).toHaveValue('Keep my fixture question');
  await expect(page.getByText('Fixture tutor answer',{exact:true})).toHaveCount(0);
  blocked=false;await question.press('Enter');await expect(page.getByText('Fixture tutor answer',{exact:true})).toBeVisible();await expect(question).toHaveValue('');
 });
 });
}
