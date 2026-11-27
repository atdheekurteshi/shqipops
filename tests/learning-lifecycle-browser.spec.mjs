import {test,expect} from '@playwright/test';
// Prepared only: run against learning-lifecycle-harness after browser sockets
// become available. This file is not evidence of an executed browser journey.
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 test.describe(`${viewport.width}px`,()=>{test.use({viewport});
 test('StrictMode load, retained failed draft, retry and pending module navigation',async({page})=>{
  let fail=true,held,release;let submissions=0;
  await page.route('**/api/**',async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/api/progress')return route.fulfill({json:{progress:[]}});
   if(path==='/api/submissions'&&route.request().method()==='POST'){
    submissions++;if(fail)return route.fulfill({status:503,json:{error:'Fixture failure'}});
    held=route;await new Promise(r=>release=r);return route.fulfill({json:{success:true,submission:{...route.request().postDataJSON(),id:1,module_id:'mod-1',status:'submitted'}}}).catch(()=>{});
   }
   if(path==='/api/submissions')return route.fulfill({json:{submissions:[]}});
   if(path.startsWith('/api/chat/sessions/'))return route.fulfill({json:{sessions:[]}});
   return route.fulfill({status:503,json:{error:'Fixture disabled'}});
  });
  await page.goto(process.env.SHQIPOPS_LEARNING_HARNESS_URL||'http://127.0.0.1:4190');
  const repo=page.getByLabel('GitHub Repo URL'),draft=page.getByLabel('Explain your work');
  await expect(page.getByRole('button',{name:'Submit Lab for Review'})).toBeEnabled();
  await repo.fill('https://github.com/fixture/repo');await draft.fill('Retained fixture draft');await page.getByRole('button',{name:'Submit Lab for Review'}).click();
  await expect(page.getByRole('alert')).toContainText('not confirmed');await expect(draft).toHaveValue('Retained fixture draft');
  await page.getByRole('button',{name:'Reload saved learning',exact:true}).click();await expect(page.getByRole('button',{name:'Submit Lab for Review'})).toBeEnabled();
  fail=false;await page.getByRole('button',{name:'Submit Lab for Review'}).click();await expect(repo).toBeDisabled();await expect.poll(()=>!!held).toBe(true);
  await page.getByRole('link',{name:'Fixture module two'}).click();await expect(repo).toHaveValue('');await expect(draft).toHaveValue('');release();
  await expect(page.getByRole('button',{name:'Submit Lab for Review'})).toBeEnabled();await expect(page.getByText('Status: submitted',{exact:true})).toHaveCount(0);expect(submissions).toBe(2);
 });});
}

for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 test.describe(`${viewport.width}px module progress recovery`,()=>{
  test.use({viewport});
  test('reload a failed progress write before applying the action for the recovered state',async({page})=>{
   const writes=[];
   let recovered=false;
   await page.route('**/api/**',async route=>{
    const request=route.request();
    const path=new URL(request.url()).pathname;
    if(path==='/api/progress'&&request.method()==='POST'){
     writes.push(request.postDataJSON().completed);
     if(writes.length===1)return route.fulfill({status:503,json:{error:'Fixture failure'}});
     return route.fulfill({json:{success:true}});
    }
    if(path==='/api/progress')return route.fulfill({json:{progress:recovered?[{module_id:'mod-1',completed:1}]:[]}});
    if(path==='/api/submissions')return route.fulfill({json:{submissions:[]}});
    if(path.startsWith('/api/chat/sessions/'))return route.fulfill({json:{sessions:[]}});
    return route.fulfill({status:503,json:{error:'Fixture disabled'}});
   });
   await page.goto(process.env.SHQIPOPS_LEARNING_HARNESS_URL||'http://127.0.0.1:4190');
   const mark=page.getByRole('button',{name:/^(Mark Complete|Shëno të Përfunduar)$/});
   const completed=page.getByRole('button',{name:/^(Completed|E Përfunduar)$/});
   await mark.click();
   await expect(page.getByRole('alert')).toContainText('Progress save was not confirmed');
   await expect(mark).toBeDisabled();
   recovered=true;
   await page.getByRole('button',{name:'Reload saved learning',exact:true}).click();
   await expect(completed).toBeEnabled();
   await completed.click();
   await expect(mark).toBeEnabled();
   expect(writes).toEqual([true,false]);
  });
 });
}
