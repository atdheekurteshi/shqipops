import {test,expect} from '@playwright/test';
for(const viewport of [{width:1280,height:900},{width:390,height:844}])test.describe(`${viewport.width}px`,()=>{test.use({viewport});
test('unavailable progress → explicit retry → confirmed progress → failed refresh retains confirmed view',async({page})=>{let fail=true;await page.route('**/api/**',r=>{const path=new URL(r.request().url()).pathname;if(path==='/api/auth/me')return r.fulfill({json:{user:{id:'fixture',name:'Fixture',email:'fixture@example.test',role:'student'}}});if(path==='/api/progress')return r.fulfill({status:fail?503:200,json:{progress:[{module_id:'mod-1',completed:1}]}});if(path==='/api/leaderboard')return r.fulfill({json:{leaderboard:[{name:'Fixture',completed_count:1}]}});return r.fulfill({json:{enabled:false}});});await page.goto(process.env.SHQIPOPS_DASHBOARD_HARNESS_URL||'http://127.0.0.1:4198');await expect(page.getByRole('heading',{name:'Dashboard unavailable'})).toBeVisible();await expect(page.getByText(/Unconfirmed progress is not shown as zero/)).toBeVisible();fail=false;await page.getByRole('button',{name:'Reload dashboard data',exact:true}).click();await expect(page.getByRole('heading',{name:/Fixture/})).toBeVisible();await expect(page.getByText(/^1 \/ \d+ /)).toBeVisible();fail=true;await page.getByRole('button',{name:'Reload dashboard data',exact:true}).click();await expect(page.getByRole('alert').filter({hasNotText:'AI usage'})).toContainText('Previous confirmed progress is kept');await expect(page.getByText(/^1 \/ \d+ /)).toBeVisible();});
test('ranking failure warns without concealing confirmed learning progress',async({page})=>{await page.route('**/api/**',r=>{const path=new URL(r.request().url()).pathname;if(path==='/api/auth/me')return r.fulfill({json:{user:{id:'fixture',name:'Fixture',email:'fixture@example.test',role:'student'}}});if(path==='/api/progress')return r.fulfill({json:{progress:[{module_id:'mod-1',completed:1}]}});if(path==='/api/leaderboard')return r.fulfill({status:503,json:{}});return r.fulfill({json:{enabled:false}});});await page.goto(process.env.SHQIPOPS_DASHBOARD_HARNESS_URL||'http://127.0.0.1:4198');await expect(page.getByText('Leaderboard is unavailable. Confirmed learning progress is still shown.',{exact:true})).toBeVisible();await expect(page.getByText(/^1 \/ \d+ /)).toBeVisible();});
test('stalled ranking keeps progress available and an explicit reload restores the ranking', async ({page}) => {
  let releaseFirstRanking;
  const firstRanking = new Promise(resolve => { releaseFirstRanking = resolve; });
  let rankingRequests = 0;
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/auth/me') {
      return route.fulfill({json:{user:{id:'fixture',name:'Fixture',email:'fixture@example.test',role:'student'}}});
    }
    if (path === '/api/progress') return route.fulfill({json:{progress:[{module_id:'mod-1',completed:1}]}});
    if (path === '/api/leaderboard') {
      if (++rankingRequests === 1) {
        await firstRanking;
        return route.abort().catch(() => {});
      }
      return route.fulfill({json:{leaderboard:[{name:'Restored Ranking',completed_count:1}]}});
    }
    return route.fulfill({json:{enabled:false}});
  });
  try {
    await page.goto(process.env.SHQIPOPS_DASHBOARD_HARNESS_URL || 'http://127.0.0.1:4198');
    const warning = page.getByText('Leaderboard is unavailable. Confirmed learning progress is still shown.', {exact:true});
    const reload = page.getByRole('button', {name:'Reload dashboard data', exact:true});
    await expect(warning).toBeVisible({timeout:8000});
    await expect(page.getByText(/^1 \/ \d+ /)).toBeVisible();
    await expect(reload).toBeEnabled();
    await reload.click();
    await expect(page.getByText('Restored Ranking', {exact:true})).toBeVisible();
    await expect(warning).toHaveCount(0);
    await expect(page.getByText(/^1 \/ \d+ /)).toBeVisible();
  } finally {
    releaseFirstRanking();
  }
});
});

for (const viewport of [{width:1280,height:900},{width:390,height:844}]) {
 test.describe(`required progress timeout at ${viewport.width}px`, () => {
  test.use({viewport});
  test('a stalled refresh retains confirmed progress and releases explicit retry', async ({page}) => {
   let attempts=0, release;
   const held=new Promise(resolve=>{release=resolve;});
   await page.clock.install();
   await page.route('**/api/**',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/api/auth/me')return route.fulfill({json:{user:{id:'fixture',name:'Fixture',email:'fixture@example.test',role:'student'}}});
    if(path==='/api/progress'){
     if(++attempts===2){await held;return route.fulfill({json:{progress:[]}}).catch(()=>{});}
     return route.fulfill({json:{progress:[{module_id:'mod-1',completed:1}]}});
    }
    if(path==='/api/leaderboard')return route.fulfill({json:{leaderboard:[]}});
    return route.fulfill({json:{enabled:false}});
   });
   try {
    await page.goto(process.env.SHQIPOPS_DASHBOARD_HARNESS_URL || 'http://127.0.0.1:4198');
    const progress=page.getByText(/^1 \/ \d+ /);
    const reload=page.getByRole('button',{name:'Reload dashboard data',exact:true});
    const warning=page.getByRole('alert').filter({hasText:'Previous confirmed progress is kept'});
    await expect(progress).toBeVisible();
    await reload.click();
    await expect.poll(()=>attempts).toBe(2);
    await expect(reload).toBeDisabled();
    await page.clock.fastForward(15_001);
    await expect(warning).toBeVisible();
    await expect(progress).toBeVisible();
    await expect(reload).toBeEnabled();
    await reload.press('Enter');
    await expect.poll(()=>attempts).toBe(3);
    await expect(warning).toHaveCount(0);
    release();
    await expect(progress).toBeVisible();
   } finally {release();}
  });
 });
}
