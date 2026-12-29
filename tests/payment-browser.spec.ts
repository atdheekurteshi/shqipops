import {test,expect} from '@playwright/test';
for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 test.describe(`${viewport.width}px`,()=>{
  test.use({viewport});
  test('forged success query cannot claim PRO; pending receipt needs verified recheck',async({page})=>{
   let paid=false;const user=()=>({id:1,name:'Fixture learner',email:'fixture@example.invalid',role:'student',is_contributor:paid?1:0});
   await page.addInitScript(()=>localStorage.setItem('shqipops_token','fixture-token'));
   await page.route('https://**/*',r=>r.abort());
   await page.route('**/api/**',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/api/auth/me')return route.fulfill({json:{user:user()}});
    if(path==='/api/progress')return route.fulfill({json:{progress:[]}});
    if(path==='/api/leaderboard')return route.fulfill({json:{leaderboard:[]}});
    if(path==='/api/payments/cs_fixture')return route.fulfill({json:{status:paid?'paid':'pending',contributor:paid}});
    return route.fulfill({status:503,json:{error:'Disabled in fixture'}});
   });
   const base=process.env.SHQIPOPS_UI_URL || 'http://127.0.0.1:4173';
   await page.goto(base+'/dashboard?payment=success');
   await expect(page.getByRole('alert').filter({hasNotText:'AI usage'})).toContainText('could not be verified');
   await expect(page.getByText('Your account now has the PRO badge',{exact:false})).toHaveCount(0);
   await page.goto(base+'/dashboard?payment=success&session_id=cs_fixture');
   await expect(page.getByRole('alert').filter({hasNotText:'AI usage'})).toContainText('awaiting confirmation');
   await expect(page.getByText('Your account now has the PRO badge',{exact:false})).toHaveCount(0);
   paid=true;await page.getByRole('button',{name:'Check payment again',exact:true}).click();
   await expect(page.getByText('Your account now has the PRO badge',{exact:false})).toBeVisible();
  });
  test('stop waiting suppresses a late checkout redirect and leaves an explicit retry',async({page})=>{
   let release!:()=>void;const held=new Promise<void>(resolve=>{release=resolve;});let checkouts=0,external=0;
   await page.addInitScript(()=>localStorage.setItem('shqipops_token','fixture-token'));
   await page.route('https://**/*',route=>{external++;return route.abort();});
   await page.route('**/api/**',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/api/auth/me')return route.fulfill({json:{user:{id:1,name:'Fixture learner',email:'fixture@example.invalid',role:'student',is_contributor:0}}});
    if(path==='/api/progress')return route.fulfill({json:{progress:[]}});
    if(path==='/api/leaderboard')return route.fulfill({json:{leaderboard:[]}});
    if(path==='/api/contribute'){
     checkouts++;if(checkouts===1){await held;await route.fulfill({json:{url:'https://checkout.stripe.com/c/pay/fixture'}}).catch(()=>{});return;}
     return route.fulfill({status:503,json:{error:'Fixture checkout unavailable'}});
    }
    return route.fulfill({status:503,json:{error:'Disabled in fixture'}});
   });
   const base=process.env.SHQIPOPS_UI_URL || 'http://127.0.0.1:4173';await page.goto(base+'/dashboard');
   // Phones show the contribution card only, without the extra button in the header.
   const checkout=page.getByRole('button',{name:viewport.width<640?/^(Contribute|Kontribuo) \$19$/:/^(Support ShqipOps|Mbështet ShqipOps)$/});
   await checkout.click();await expect.poll(()=>checkouts).toBe(1);await expect(checkout).toBeDisabled();
   await page.getByRole('button',{name:'Stop waiting for payment response',exact:true}).click();
   await expect(page.getByRole('alert').filter({hasNotText:'AI usage'})).toContainText('does not cancel a checkout or payment');release();
   await expect(checkout).toBeEnabled();await checkout.click();await expect.poll(()=>checkouts).toBe(2);
   await expect(page.getByRole('alert').filter({hasNotText:'AI usage'})).toContainText('No payment success is confirmed');
   await expect(checkout).toBeEnabled();expect(external).toBe(0);
   await expect(page.getByText('Your account now has the PRO badge',{exact:false})).toHaveCount(0);
  });
 });
}
