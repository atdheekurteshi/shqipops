import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApiFetch,TOKEN_KEY} from '../.test-build/session-api.mjs';
import {createAuthSession} from '../.test-build/authSession.mjs';
const user=id=>({id,name:'Fixture',email:id+'@example.test',role:'student'});
function storage(token='old'){const data=new Map(token?[[TOKEN_KEY,token]]:[]);return{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};}
test('late old401 cannot clear newer token; current401 invalidates once',async()=>{const s=storage(),pending=[];let invalid=0;const api=createApiFetch(s,()=>new Promise(r=>pending.push(r)),'https://app.test',()=>invalid++);const old=api('/api/progress');s.setItem(TOKEN_KEY,'new');pending[0](new Response(null,{status:401}));await old;assert.equal(s.getItem(TOKEN_KEY),'new');assert.equal(invalid,0);const fresh=api('/api/progress');pending[1](new Response(null,{status:401}));await fresh;assert.equal(s.getItem(TOKEN_KEY),null);assert.equal(invalid,1);});
test('API attaches stored token only to same-origin API and does not auto-persist login responses',async()=>{const s=storage(),seen=[];const api=createApiFetch(s,async(input,init)=>{seen.push(new Headers(init.headers).get('Authorization'));return Response.json({token:'response-token'});},'https://app.test');for(const url of ['/api/progress','https://foreign.test/api/data','/assets/api/file','/api/auth/login'])await api(url);assert.deepEqual(seen,['Bearer old',null,null,'Bearer old']);assert.equal(s.getItem(TOKEN_KEY),'old');});
test('an explicitly different bearer response cannot remove current stored token',async()=>{const s=storage();const api=createApiFetch(s,async()=>new Response(null,{status:401}),'https://app.test');await api('/api/progress',{headers:{Authorization:'Bearer foreign'}});assert.equal(s.getItem(TOKEN_KEY),'old');});
test('late refresh cannot restore old user after logout or replace new login',async()=>{for(const action of ['logout','login']){const s=storage(),pending=[],events=[];const auth=createAuthSession(s,()=>new Promise(r=>pending.push(r)),(u)=>events.push(u));const old=auth.refresh();if(action==='logout'){const out=auth.logout();assert.equal(s.getItem(TOKEN_KEY),null);pending[1](Response.json({success:true}));await out;}else auth.login('new',user('new'));pending[0](Response.json({user:user('old')}));await old;assert.equal(events.at(-1)?.id??null,action==='logout'?null:'new');}});
test('late logout success/failure cannot delete new login token',async()=>{for(const fail of [false,true]){const s=storage(),events=[];let done,reject;const auth=createAuthSession(s,()=>new Promise((r,j)=>{done=r;reject=j;}),u=>events.push(u));const out=auth.logout();assert.equal(events.at(-1),null);auth.login('new',user('new'));if(fail)reject(Error('offline'));else done(Response.json({success:true}));await out;assert.equal(s.getItem(TOKEN_KEY),'new');assert.equal(events.at(-1).id,'new');}});
test('newest refresh wins, including late JSON parsing and component invalidation',async()=>{const s=storage(),events=[];let json;let n=0;const auth=createAuthSession(s,async()=>++n===1?{ok:true,json:()=>new Promise(r=>json=r)}:Response.json({user:user('latest')}),u=>events.push(u));const old=auth.refresh();await new Promise(setImmediate);assert.equal(typeof json,'function');await auth.refresh();json({user:user('old')});await old;assert.equal(events.at(-1).id,'latest');auth.invalidate();});
test('malformed identity rejects and missing token requires no network',async()=>{const s=storage(),events=[];let calls=0;const auth=createAuthSession(s,async()=>{calls++;return Response.json({user:{role:'admin'}});},u=>events.push(u));await auth.refresh();assert.equal(events.at(-1),null);assert.throws(()=>auth.login('bad',{role:'admin'}));s.removeItem(TOKEN_KEY);await auth.refresh();assert.equal(calls,1);});
test('current401 API invalidation closes Auth state without reviving a stale refresh',async()=>{const s=storage(),events=[];let auth;const api=createApiFetch(s,async()=>new Response(null,{status:401}),'https://app.test',()=>void auth.refresh());auth=createAuthSession(s,api,u=>events.push(u));await auth.refresh();assert.equal(s.getItem(TOKEN_KEY),null);assert.equal(events.at(-1),null);});

test('external token replacement hides prior account until new identity resolves',async()=>{const s=storage(),events=[];let release;const auth=createAuthSession(s,()=>new Promise(r=>release=r),(user,loading)=>events.push({user,loading}));auth.login('old',user('first'));s.setItem(TOKEN_KEY,'external-new');const fresh=auth.refresh();assert.deepEqual(events.at(-1),{user:null,loading:true});release(Response.json({user:user('second')}));await fresh;assert.deepEqual(events.at(-1),{user:user('second'),loading:false});});

test('local logout completion is available before the server finishes and cannot redirect a later sign-in', async () => {
 for (const outcome of ['success','offline']) {
  const s = storage();
  const events = [];
  let completeRequest, failRequest, seenAuthorization;
  const api = createApiFetch(s, (_input,init) => {
   seenAuthorization = new Headers(init.headers).get('Authorization');
   return new Promise((resolve,reject) => {
    completeRequest = resolve;
    failRequest = reject;
   });
  }, 'https://app.test');
  const auth = createAuthSession(s,api,u=>events.push(u));
  const navigations = [];
  const logout = auth.logout().then(()=>navigations.push('/'));
  assert.equal(s.getItem(TOKEN_KEY),null);
  assert.equal(events.at(-1),null);
  assert.equal(seenAuthorization,'Bearer old');
  await new Promise(setImmediate);
  assert.deepEqual(navigations,['/']);

  auth.login('new',user('new'));
  navigations.push('/dashboard');
  if (outcome==='offline') failRequest(new Error('offline'));
  else completeRequest(Response.json({success:true}));
  await logout;
  await new Promise(setImmediate);
  assert.deepEqual(navigations,['/','/dashboard']);
  assert.equal(s.getItem(TOKEN_KEY),'new');
  assert.equal(events.at(-1).id,'new');
 }
});

for (const failure of ['unavailable response', 'network error', 'unverified payload']) {
 test(`temporary session failure can retry with the existing credentials: ${failure}`, async () => {
  const s = storage();
  const events = [];
  const authorization = [];
  let recovering = false;
  const api = createApiFetch(s, async (_url, init) => {
   authorization.push(new Headers(init.headers).get('Authorization'));
   if (recovering) return Response.json({user:user('fixture')});
   if (failure === 'network error') throw Error('fixture disconnected');
   if (failure === 'unverified payload') return Response.json({user:{role:'student'}});
   return new Response(null, {status:503});
  }, 'https://app.test');
  const auth = createAuthSession(s, api, (account, loading, unavailable = false) =>
   events.push({account, loading, unavailable}));
  await auth.refresh();
  assert.deepEqual(events.at(-1),{account:null,loading:false,unavailable:true});
  assert.equal(s.getItem(TOKEN_KEY),'old');

  recovering = true;
  await auth.refresh();
  assert.deepEqual(events.at(-2),{account:null,loading:true,unavailable:false});
  assert.deepEqual(events.at(-1),{account:user('fixture'),loading:false,unavailable:false});
  assert.deepEqual(authorization,['Bearer old','Bearer old']);
 });
}

test('a 401 after a temporary failure clears the token and requests sign-in', async () => {
 const s = storage();
 const events = [];
 let status = 503;
 const auth = createAuthSession(s, async () => new Response(null,{status}), (account, loading, unavailable = false) =>
  events.push({account,loading,unavailable}));
 await auth.refresh();
 assert.equal(events.at(-1).unavailable,true);
 status = 401;
 await auth.refresh();
 assert.deepEqual(events.at(-1),{account:null,loading:false,unavailable:false});
 assert.equal(s.getItem(TOKEN_KEY),null);
});

for (const stage of ['initial read','read after response']) {
 test(`credential storage failure during ${stage} settles verification and allows retry`, async () => {
  const disk = storage();
  let blocked = stage === 'initial read';
  let recover = false;
  let requests = 0;
  const events = [];
  const auth = createAuthSession({
   ...disk,
   getItem(key) {
    if (blocked) throw Error('Fixture storage temporarily unavailable');
    return disk.getItem(key);
   },
  }, async () => {
   requests++;
   if (!recover && stage === 'read after response') blocked = true;
   return Response.json({user:user('verified')});
  }, (account,loading,unavailable=false) => events.push({account,loading,unavailable}));

  await auth.refresh();
  assert.deepEqual(events.at(-1),{account:null,loading:false,unavailable:true});
  assert.equal(disk.getItem(TOKEN_KEY),'old');
  assert.equal(requests,stage==='initial read'?0:1);
  blocked = false;
  recover = true;
  await auth.refresh();
  assert.deepEqual(events.at(-1),{account:user('verified'),loading:false,unavailable:false});
  assert.equal(disk.getItem(TOKEN_KEY),'old');
 });
}

for (const phase of ['response', 'identity body']) {
 test(`stalled identity ${phase} settles verification and explicit retry succeeds`, {timeout:1000}, async () => {
  const s = storage(), events = [];
  let recovering = false, signal, late;
  const stalled = new Promise(resolve => { late = resolve; });
  const auth = createAuthSession(s, async (_url,init) => {
   signal = init?.signal;
   if (recovering) return Response.json({user:user('current')});
   return phase === 'response' ? stalled : {ok:true,status:200,json:()=>stalled};
  }, (account,loading,unavailable=false) => events.push({account,loading,unavailable}), 20);
  await auth.refresh();
  assert.deepEqual(events.at(-1),{account:null,loading:false,unavailable:true});
  assert.equal(signal.aborted,true);
  assert.equal(s.getItem(TOKEN_KEY),'old');
  recovering = true;
  await auth.refresh();
  assert.equal(events.at(-1).account.id,'current');
  late(phase === 'response' ? Response.json({user:user('late')}) : {user:user('late')});
  await new Promise(setImmediate);
  assert.equal(events.at(-1).account.id,'current');
 });
}
