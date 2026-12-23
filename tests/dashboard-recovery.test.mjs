import {test} from 'node:test';import assert from 'node:assert/strict';
import {createDashboardLoader,readDashboard,DASHBOARD_ERROR} from '../.test-build/dashboardState.mjs';
const user={id:'fixture',name:'Fixture',email:'fixture@example.test',role:'student'},ids=['m1','m2'];
const response=v=>Response.json(v);const request=async url=>url==='/api/auth/me'?response({user}):url==='/api/progress'?response({progress:[{module_id:'m1',completed:1}]}):response({leaderboard:[{name:'Fixture',completed_count:1}]});
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return{promise,resolve};};
test('verified identity/progress/ranking returns one coherent confirmed snapshot',async()=>{const s=await readDashboard(request,ids,new AbortController().signal,()=>{});assert.equal(s.user.id,'fixture');assert.deepEqual(s.progress,{m1:true});assert.equal(s.leaderboard[0].completed_count,1);assert.equal(s.warning,null);});
test('core HTTP/malformed JSON/invalid user fail instead of fabricating zero progress',async()=>{for(const bad of [new Response('',{status:503}),new Response('{bad'),response({user:{id:'wrong'}})])await assert.rejects(readDashboard(async url=>url==='/api/auth/me'?bad:request(url),ids,new AbortController().signal,()=>{}));});
test('progress rejects missing/unknown/duplicate/invalid completed records before publish',async()=>{for(const progress of [null,{},[{module_id:'other',completed:1}],[{module_id:'m1',completed:2}],[{module_id:'m1',completed:1},{module_id:'m1',completed:0}]])await assert.rejects(readDashboard(async url=>url==='/api/progress'?response({progress}):request(url),ids,new AbortController().signal,()=>{}));});
test('optional ranking failure/invalid counts preserve validated progress with explicit warning',async()=>{for(const ranking of [null,{leaderboard:[{name:'Bad',completed_count:-1}]},{leaderboard:'invalid'}]){const s=await readDashboard(async url=>url==='/api/leaderboard'?response(ranking):request(url),ids,new AbortController().signal,()=>{});assert.deepEqual(s.progress,{m1:true});assert.equal(s.leaderboard,null);assert.match(s.warning,/unavailable/);}});
test('failed refresh retains previous confirmed snapshot, explicit retry is required',async()=>{let saved={progress:{m2:true}},fail=true,calls=0;const errors=[];const runner=createDashboardLoader(async url=>{calls++;return fail?new Response('',{status:503}):request(url);},ids,s=>saved=s,e=>errors.push(e),()=>{});assert.equal(await runner.load(),false);assert.deepEqual(saved,{progress:{m2:true}});assert.equal(calls,1);assert.equal(errors[0],DASHBOARD_ERROR);fail=false;assert.equal(await runner.load(),true);assert.deepEqual(saved.progress,{m1:true});});
test('duplicate refresh cannot launch a second request',async()=>{const wait=deferred();let calls=0;const r=createDashboardLoader(()=>{calls++;return wait.promise;},ids,()=>{},()=>{},()=>{});const p=r.load();assert.equal(await r.load(),false);assert.equal(calls,1);r.cancel();wait.resolve(response({user}));assert.equal(await p,false);});
test('cancel before identity receipt aborts signal and blocks downstream reads/publication/errors',async()=>{const wait=deferred();let signal,calls=0,publishes=0,errors=0;const r=createDashboardLoader((url,init)=>{signal=init.signal;calls++;return wait.promise;},ids,()=>publishes++,()=>errors++,()=>{});const p=r.load();r.cancel();assert.equal(signal.aborted,true);wait.resolve(response({user}));assert.equal(await p,false);assert.equal(calls,1);assert.equal(publishes,0);assert.equal(errors,0);});
test('late cancelled finalizer cannot release a newer refresh owner',async()=>{const old=deferred(),next=deferred(),busy=[];let calls=0;const r=createDashboardLoader(()=>++calls===1?old.promise:next.promise,ids,()=>{},()=>{},v=>busy.push(v));const a=r.load();r.cancel();const b=r.load();old.resolve(response({user}));await a;assert.equal(await r.load(),false);assert.deepEqual(busy,[true,true]);r.cancel();next.resolve(response({user}));await b;});
test('cancel during progress JSON decoding suppresses stale snapshot',async()=>{const entered=deferred(),wait=deferred();let publishes=0;const r=createDashboardLoader(async url=>url==='/api/progress'?{ok:true,json:()=>{entered.resolve();return wait.promise;}}:request(url),ids,()=>publishes++,()=>{},()=>{});const p=r.load();await entered.promise;r.cancel();wait.resolve({progress:[{module_id:'m1',completed:1}]});assert.equal(await p,false);assert.equal(publishes,0);});

async function withDeadline(result) {
  let timer;
  try {
    return await Promise.race([
      result,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Dashboard did not finish while the leaderboard stalled')), 500);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

for (const phase of ['headers', 'body']) {
  test(`stalled leaderboard ${phase} yield confirmed progress and abort the optional read`, {timeout:1000}, async () => {
    const stalled = deferred();
    let rankingSignal;
    const snapshot = await withDeadline(readDashboard(async (url, init) => {
      if (url !== '/api/leaderboard') return request(url);
      rankingSignal = init.signal;
      return phase === 'headers' ? stalled.promise : {ok:true,json:() => stalled.promise};
    }, ids, new AbortController().signal, () => {}, 20));

    assert.deepEqual(snapshot.progress, {m1:true});
    assert.equal(snapshot.leaderboard, null);
    assert.match(snapshot.warning, /unavailable/);
    assert.equal(rankingSignal.aborted, true);
  });
}

test('required progress failure finishes without the stalled leaderboard', {timeout:1000}, async () => {
  const stalled = deferred();
  let rankingSignal;
  const errors = [];
  const runner = createDashboardLoader(async (url, init) => {
    if (url === '/api/progress') return new Response('', {status:503});
    if (url !== '/api/leaderboard') return request(url);
    rankingSignal = init.signal;
    return stalled.promise;
  }, ids, () => assert.fail('unexpected snapshot'), error => errors.push(error), () => {});

  assert.equal(await withDeadline(runner.load()), false);
  assert.deepEqual(errors, [DASHBOARD_ERROR]);
  assert.equal(rankingSignal.aborted, true);
});

test('cancelling while ranking stalls releases the old request and allows an explicit reload', {timeout:1000}, async () => {
  const entered = deferred(), stalled = deferred();
  const snapshots = [], errors = [], busy = [];
  let rankingSignal;
  const runner = createDashboardLoader(async (url, init) => {
    if (url !== '/api/leaderboard' || rankingSignal) return request(url);
    rankingSignal = init.signal;
    entered.resolve();
    return stalled.promise;
  }, ids, snapshot => snapshots.push(snapshot), error => errors.push(error), value => busy.push(value));

  const oldLoad = runner.load();
  await entered.promise;
  runner.cancel();
  const newLoad = runner.load();
  assert.equal(await withDeadline(oldLoad), false);
  assert.equal(await newLoad, true);
  assert.equal(rankingSignal.aborted, true);
  assert.deepEqual(snapshots.map(snapshot => snapshot.leaderboard), [[{name:'Fixture',completed_count:1}]]);
  assert.deepEqual(errors, []);
  assert.deepEqual(busy, [true,true,false]);
});

for (const [stage, path] of [['identity headers','/api/auth/me'],['progress body','/api/progress']]) {
  test(`stalled required ${stage} releases retry and cannot overwrite confirmed progress`, {timeout:1000}, async () => {
    const stalled = deferred();
    const entered = deferred();
    let block = false;
    let signal;
    const snapshots = [], failures = [], busy = [];
    const loader = createDashboardLoader(async (url, init) => {
      if (!block || url !== path) return request(url);
      signal = init.signal;
      if (stage === 'identity headers') {
        entered.resolve();
        return stalled.promise;
      }
      return {ok:true,json:() => {entered.resolve();return stalled.promise;}};
    }, ids, snapshot => snapshots.push(snapshot), error => failures.push(error), value => busy.push(value), 25);

    assert.equal(await loader.load(),true);
    const confirmed = snapshots[0];
    block = true;
    const pending = loader.load();
    await entered.promise;
    assert.equal(await pending,false);
    assert.equal(signal.aborted,true);
    assert.deepEqual(snapshots,[confirmed]);
    assert.deepEqual(failures,[DASHBOARD_ERROR]);
    assert.deepEqual(busy,[true,false,true,false]);

    block = false;
    assert.equal(await loader.load(),true);
    stalled.resolve(stage === 'identity headers'
      ? response({user:{...user,name:'Stale identity'}})
      : {progress:[{module_id:'m2',completed:1}]});
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(snapshots.length,2);
    assert.equal(snapshots[1].user.name,'Fixture');
    assert.deepEqual(snapshots[1].progress,{m1:true});
    assert.deepEqual(busy,[true,false,true,false,true,false]);
  });
}

test('cancel during required identity settles even before the transport returns', {timeout:1000}, async () => {
  const stale = deferred();
  let aborted;
  const loader = createDashboardLoader((url,init) => {
    aborted = init.signal;
    return stale.promise;
  },ids,() => assert.fail('publish'),() => assert.fail('failure'),() => {}, 15_000);
  const pending = loader.load();
  loader.cancel();
  assert.equal(await pending,false);
  assert.equal(aborted.aborted,true);
  stale.resolve(response({user}));
});
