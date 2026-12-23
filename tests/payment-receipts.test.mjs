import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createServer} from 'node:net';
import Database from 'better-sqlite3';
import Stripe from 'stripe';
import {readPaymentStatus} from '../.test-build/paymentStatus.mjs';
import {publicOrigin,checkoutUrl} from '../.test-build/paymentPolicy.mjs';
const signingSecret='whsec_payment_local_fixture';
async function start(t,origin='https://app.example.test'){
 const directory=await mkdtemp(join(tmpdir(),'shqipops-payment-'));const reservation=createServer();await new Promise(r=>reservation.listen(0,'127.0.0.1',r));const port=reservation.address().port;await new Promise(r=>reservation.close(r));
 const child=spawn(process.execPath,[resolve('.test-build/payment-server.cjs')],{cwd:directory,env:{...process.env,NODE_ENV:'production',PORT:String(port),JWT_SECRET:'local-only-test-secret-of-at-least-thirty-two-characters',GEMINI_API_KEY:'',STRIPE_SECRET_KEY:'sk_test_local_only',STRIPE_WEBHOOK_SECRET:signingSecret,APP_ORIGIN:origin},stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r));}await rm(directory,{recursive:true,force:true});});
 await new Promise((accept,reject)=>{const timer=setTimeout(()=>reject(Error('server startup timeout')),10000);child.once('exit',code=>{clearTimeout(timer);reject(Error(`server exit ${code}`));});child.stdout.on('data',data=>{if(data.toString().includes('Server running')){clearTimeout(timer);accept();}});});
 const base=`http://127.0.0.1:${port}`;const post=(path,body,headers={})=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:typeof body==='string'?body:JSON.stringify(body)});
 const db=new Database(join(directory,'devops.db'));t.after(()=>db.close());
 const register=async email=>(await post('/api/auth/register',{name:'Fixture learner',email,password:'local-password-only'})).json();
 const owner=await register('owner@example.invalid'),other=await register('other@example.invalid');const headers={authorization:`Bearer ${owner.token}`};
 return{post,db,owner,other,headers,request:(path,init={})=>fetch(base+path,{...init,headers:{...headers,...init.headers}})};
}
function event(owner,overrides={}){return JSON.stringify({id:'evt_local_paid',type:'checkout.session.completed',data:{object:{id:'cs_local_fixture',mode:'payment',payment_status:'paid',client_reference_id:String(owner.user.id),amount_total:1900,currency:'usd',...overrides}}});}
const signature=body=>Stripe.webhooks.generateTestHeaderString({payload:body,secret:signingSecret});
test('register → authenticated checkout → pending receipt → signed paid webhook → verified account → fresh login',async t=>{
 const {post,db,owner,headers,request}=await start(t);
 assert.equal((await post('/api/contribute',{})).status,401);
 const checkout=await post('/api/contribute',{},headers);assert.equal(checkout.status,200);assert.match((await checkout.json()).url,/^https:\/\/checkout.stripe.com\//);
 assert.equal(db.prepare('SELECT status FROM checkout_receipts').get().status,'pending');assert.deepEqual(await readPaymentStatus('cs_local_fixture',request),{status:'pending',verified:false});
 const body=event(owner);assert.equal((await post('/api/webhook',body,{'stripe-signature':signature(body)})).status,200);
 assert.deepEqual(await readPaymentStatus('cs_local_fixture',request),{status:'paid',verified:true});
 const fresh=await post('/api/auth/login',{email:'owner@example.invalid',password:'local-password-only'});assert.equal((await fresh.json()).user.is_contributor,1);
 assert.equal((await post('/api/webhook',body,{'stripe-signature':signature(body)})).status,200);assert.equal(db.prepare('SELECT COUNT(*) n FROM checkout_receipts').get().n,1);
});
test('wrong session/user/amount/currency/status/mode or signature cannot grant PRO',async t=>{
 const {post,db,owner,other,headers}=await start(t);await post('/api/contribute',{},headers);
 for(const overrides of [{id:'cs_other'},{client_reference_id:String(other.user.id)},{amount_total:1},{amount_total:'1900'},{currency:'eur'},{payment_status:'unpaid'},{mode:'subscription'}]){
  const body=event(owner,overrides);assert.equal((await post('/api/webhook',body,{'stripe-signature':signature(body)})).status,overrides.id==='cs_other'?503:200);assert.equal(db.prepare('SELECT is_contributor FROM users WHERE id=?').get(owner.user.id).is_contributor,0);assert.equal(db.prepare('SELECT status FROM checkout_receipts').get().status,'pending');
 }
 const body=event(owner);assert.equal((await post('/api/webhook',body)).status,400);assert.equal((await post('/api/webhook',body+' ',{'stripe-signature':signature(body)})).status,400);
});
test('receipt status is authenticated/owner scoped, missing matches foreign, query strings cannot unlock',async t=>{
 const {post,other,headers,request}=await start(t);await post('/api/contribute',{},headers);
 const foreign=await request('/api/payments/cs_local_fixture',{headers:{authorization:`Bearer ${other.token}`}});const missing=await request('/api/payments/cs_missing');assert.equal(foreign.status,404);assert.equal(missing.status,404);assert.deepEqual(await foreign.json(),await missing.json());
 const anon=await request('/api/payments/cs_local_fixture',{headers:{authorization:''}});assert.equal(anon.status,401);
 assert.deepEqual(await readPaymentStatus('cs_local_fixture',path=>request(path+'?payment=success&is_contributor=1')),{status:'pending',verified:false});
});
test('invalid configured origin stops before checkout substitute; forged request origin is refused',async t=>{
 const a=await start(t,'');assert.equal((await a.post('/api/contribute',{},a.headers)).status,503);assert.equal(a.db.prepare('SELECT COUNT(*) n FROM checkout_receipts').get().n,0);
 const b=await start(t);assert.equal((await b.post('/api/contribute',{}, {...b.headers,origin:'https://attacker.example'})).status,403);assert.equal(b.db.prepare('SELECT COUNT(*) n FROM checkout_receipts').get().n,0);
});
test('public origin and checkout URL reject unsafe destinations',()=>{
 for(const value of [undefined,'','javascript:alert(1)','http://app.example','https://user:pass@app.example','https://app.example/path','https://app.example?x=1'])assert.equal(publicOrigin(value),null);
 assert.equal(publicOrigin('https://app.example/'),'https://app.example');assert.equal(publicOrigin('http://localhost:4173'),'http://localhost:4173');
 for(const value of ['https://checkout.stripe.com.evil.example/','javascript:alert(1)','http://checkout.stripe.com/','https://u:p@checkout.stripe.com/',null])assert.equal(checkoutUrl(value),false);
 assert.equal(checkoutUrl('https://checkout.stripe.com/c/pay/cs_fixture'),true);
});
test('client rejects malformed/foreign/error receipts and permits an explicit pending→paid recheck',async()=>{
 for(const transport of [async()=>new Response('',{status:404}),async()=>Response.json({status:'paid',contributor:'true'}),async()=>Response.json({success:true}),async()=>new Response('not JSON'),async()=>{throw Error('offline');}])await assert.rejects(readPaymentStatus('cs_fixture',transport));
 let calls=0;await assert.rejects(readPaymentStatus('',async()=>{calls++;return Response.json({});}));assert.equal(calls,0);
 assert.deepEqual(await readPaymentStatus('cs_fixture',async()=>Response.json({status:'pending',contributor:false})),{status:'pending',verified:false});assert.deepEqual(await readPaymentStatus('cs_fixture',async()=>Response.json({status:'paid',contributor:true})),{status:'paid',verified:true});
});
