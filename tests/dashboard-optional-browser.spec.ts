import {test,expect} from '@playwright/test';
for(const viewport of [{width:1280,height:900},{width:390,height:844}])test.describe(`Optional dashboard ${viewport.width}`,()=>{
 test.use({viewport});
 test('invalid quota fails closed; stopped generation preserves goal and ignores late output',async({page})=>{
  let valid=false,calls=0;let release!:()=>void;const held=new Promise<void>(r=>release=r);
  await page.addInitScript(()=>localStorage.setItem('shqipops_token','fixture'));
  await page.route('https://**/*',r=>r.abort());
  await page.route('**/api/**',async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/api/auth/me')return route.fulfill({json:{user:{id:1,name:'Fixture',email:'fixture@example.invalid',role:'student',is_contributor:0}}});
   if(path==='/api/progress')return route.fulfill({json:{progress:[]}});
   if(path==='/api/leaderboard')return route.fulfill({json:{leaderboard:[]}});
   if(path==='/api/ai/usage')return route.fulfill({json:valid?{day:'2026-11-17',enabled:true,limit:3,used:0,remaining:3}:{enabled:true,remaining:99}});
   if(path==='/api/ai/roadmap'){calls++;await held;await route.fulfill({json:{roadmap:'Late fixture roadmap'}}).catch(()=>{});return;}
   return route.fulfill({status:503,json:{error:'Disabled fixture'}});
  });
  await page.goto((process.env.SHQIPOPS_UI_URL||'http://127.0.0.1:4173')+'/dashboard');
  const generate=page.getByRole('button',{name:/Generate Plan|Gjenero Planin/});
  await expect(page.getByRole('alert')).toContainText('usage could not be verified');await expect(generate).toBeDisabled();
  valid=true;await page.getByRole('button',{name:'Refresh AI usage',exact:true}).click();await expect(generate).toBeEnabled();
  await page.getByRole('textbox',{name:'Career goal',exact:true}).fill('Fixture goal');await generate.click();await expect.poll(()=>calls).toBe(1);
  await page.getByRole('button',{name:'Stop waiting for roadmap',exact:true}).click();release();
  await expect(page.getByRole('alert')).toContainText('attempt may already have been counted');
  await expect(page.getByRole('textbox',{name:'Career goal',exact:true})).toHaveValue('Fixture goal');
  await expect(page.getByText('Late fixture roadmap',{exact:true})).toHaveCount(0);await expect(generate).toBeDisabled();
 });
});
