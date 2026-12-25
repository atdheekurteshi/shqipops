import {test,expect} from '@playwright/test';
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 test.describe(`${viewport.width}px`,()=>{
 test.use({viewport});
 test('failed completion does not claim success; reload and retry survives page reload',async({page})=>{
  let saved=false,fail=true;
  // Completion is only offered once an instructor approved the module's submission.
  const approved=['mod-1','mod-2'].map((module_id,index)=>({id:index+1,module_id,status:'approved',created_at:'2026-11-20'}));
  await page.addInitScript(()=>localStorage.setItem('shqipops_token','local-learning-fixture'));
  await page.route('https://**/*',r=>r.abort());
  await page.route('**/api/**',async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/api/auth/me')return route.fulfill({json:{user:{id:1,name:'Fixture',email:'fixture@example.invalid',role:'student',is_contributor:0}}});
   if(path==='/api/submissions')return route.fulfill({json:{submissions:approved}});
   if(path.startsWith('/api/chat/sessions/'))return route.fulfill({json:{sessions:[]}});
   if(path==='/api/progress'){
    if(route.request().method()==='POST'){
     if(fail)return route.fulfill({status:503,json:{error:'Fixture save failure'}});
     saved=route.request().postDataJSON().completed;return route.fulfill({json:{success:true}});
    }
    return route.fulfill({json:{progress:saved?[{module_id:'mod-1',completed:1}]:[]}});
   }
   return route.fulfill({status:503,json:{error:'Fixture disabled'}});
  });
  await page.goto((process.env.SHQIPOPS_UI_URL || 'http://127.0.0.1:4173')+'/module/mod-1');
  const incomplete=page.getByRole('button',{name:/^(Mark Complete|Shëno të Përfunduar)$/});
  await expect(incomplete).toBeEnabled();await incomplete.click();
  await expect(page.getByRole('alert')).toContainText('not confirmed');await expect(incomplete).toBeDisabled();
  await expect(page.getByRole('button',{name:/^(Completed|E Përfunduar)$/})).toHaveCount(0);
  await page.getByRole('button',{name:'Reload saved learning',exact:true}).click();await expect(incomplete).toBeEnabled();
  fail=false;await incomplete.click();await expect(page.getByRole('button',{name:/^(Completed|E Përfunduar)$/})).toBeVisible();
  await page.reload();await expect(page.getByRole('button',{name:/^(Completed|E Përfunduar)$/})).toBeEnabled();
  await page.goto((process.env.SHQIPOPS_UI_URL || 'http://127.0.0.1:4173')+'/module/mod-2');await expect(incomplete).toBeEnabled();
 });
 });
}
