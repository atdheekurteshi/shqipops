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
    // Marking complete requires an approved project submission.
    if(path==='/api/submissions')return route.fulfill({json:{submissions:[{id:1,module_id:'mod-1',status:'approved',github_url:'https://github.com/fixture/repo',explanation:'Approved fixture',terminal_output:'',created_at:'2026-12-01T00:00:00Z'}]}});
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


for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 test.describe(`module response recovery at ${viewport.width}px`,()=>{
  test.use({viewport});
  test('a stalled module read and submission both return to explicit reload',async({page})=>{
   await page.clock.install();
   let reads=0,posts=0,blockReads=true,stored=null;
   const held=[];
   try{
    await page.route('**/api/**',async route=>{
     const request=route.request();
     const path=new URL(request.url()).pathname;
     if(path==='/api/progress'){
      reads++;
      if(blockReads)await new Promise(resolve=>held.push(resolve));
      return route.fulfill({json:{progress:[]}}).catch(()=>{});
     }
     if(path==='/api/submissions'&&request.method()==='POST'){
      posts++;
      stored={...request.postDataJSON(),id:99,status:'submitted'};
      await new Promise(resolve=>held.push(resolve));
      return route.fulfill({json:{success:true,submission:stored}}).catch(()=>{});
     }
     if(path==='/api/submissions')return route.fulfill({json:{submissions:stored?[stored]:[]}});
     if(path.startsWith('/api/chat/sessions/'))return route.fulfill({json:{sessions:[]}});
     return route.fulfill({status:503,json:{error:'Fixture unavailable'}});
    });
    await page.goto(process.env.SHQIPOPS_LEARNING_HARNESS_URL||'http://127.0.0.1:4190');
    const reload=page.getByRole('button',{name:'Reload saved learning',exact:true});
    const submit=page.getByRole('button',{name:'Submit Lab for Review'});
    await expect.poll(()=>reads).toBeGreaterThan(0);
    await page.clock.fastForward(30_001);
    await expect(page.getByRole('alert')).toContainText('Saved learning could not be loaded');
    await expect(reload).toBeEnabled();
    blockReads=false;
    await reload.press('Enter');
    await expect(submit).toBeEnabled();

    const draft=page.getByLabel('Explain your work');
    await page.getByLabel('GitHub Repo URL').fill('https://github.com/fixture/repo');
    await draft.fill('Draft confirmed only after a reload');
    await submit.click();
    await expect.poll(()=>posts).toBe(1);
    await page.clock.fastForward(30_001);
    await expect(page.getByRole('alert')).toContainText('Submission save was not confirmed');
    await expect(draft).toHaveValue('Draft confirmed only after a reload');
    await expect(submit).toBeDisabled();
    await reload.click();
    await expect(page.getByText('Status: submitted',{exact:true})).toBeVisible();
    expect(posts).toBe(1);
   }finally{
    for(const release of held)release();
   }
  });
 });
}
