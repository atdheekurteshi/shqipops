import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLearningController} from '../.test-build/learningLifecycle.mjs';
import {readLearningState} from '../.test-build/learningState.mjs';

const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return{promise,resolve};};
const saved=path=>Response.json(path==='/api/progress'?{progress:[]}:{submissions:[]});
const draft={github_url:'https://github.com/fixture/repo',explanation:'Retain this draft',terminal_output:'fixture output',request_id:'fixture-request-001'};
function fixture(request=async path=>saved(path),moduleId='mod-1') {
 const state={busy:null,ready:false,error:null,snapshots:[],progress:[],submissions:[],events:[]};
 const events={};for(const key of ['busy','ready','error'])events[key]=value=>{state[key]=value;state.events.push([key,value]);};
 events.snapshot=value=>{state.snapshots.push(value);state.events.push(['snapshot',value]);};
 events.progress=value=>{state.progress.push(value);state.events.push(['progress',value]);};
 events.submission=value=>{state.submissions.push(value);state.events.push(['submission',value]);};
 return {state,controller:createLearningController(moduleId,request,events)};
}
test('initial load owns both reads; duplicate reload and all writes are blocked until confirmed',async()=>{
 const gate=deferred();let calls=0;const f=fixture(async path=>{calls++;await gate.promise;return saved(path);});
 const a=f.controller.reload();assert.equal(f.state.busy,'load');assert.equal(await f.controller.reload(),false);assert.equal(await f.controller.progress(true),false);assert.equal(await f.controller.submit(draft),false);assert.equal(calls,2);
 gate.resolve();assert.equal(await a,true);assert.equal(f.state.ready,true);assert.equal(f.state.busy,null);assert.equal(f.state.snapshots.length,1);
});
test('failed/ambiguous saved reads require explicit retry without publishing false empty state',async()=>{
 for(const bad of [new Response('',{status:503}),new Response('bad-json'),Response.json({progress:[{module_id:'mod-1',completed:1},{module_id:'mod-1',completed:0}]})]){
  let fail=true;const f=fixture(async path=>path==='/api/progress'&&fail?bad:saved(path));assert.equal(await f.controller.reload(),false);assert.equal(f.state.ready,false);assert.equal(f.state.snapshots.length,0);assert.match(f.state.error,/could not be loaded/);assert.equal(await f.controller.progress(true),false);fail=false;assert.equal(await f.controller.reload(),true);assert.equal(f.state.error,null);
 }
});
test('duplicate, invalid-ID and unreadable submission rows are rejected',async()=>{
 for(const submissions of [[{id:0,module_id:'mod-1',status:'submitted'}],[{id:1,module_id:'mod-1',status:'submitted'},{id:1,module_id:'mod-2',status:'approved'}],null])await assert.rejects(readLearningState('mod-1',async path=>path==='/api/submissions'?Response.json({submissions}):saved(path)));
});
test('progress save owns pending state, blocks submission/reload and publishes only confirmed response',async()=>{
 const gate=deferred();let posts=0;const f=fixture(async(path,init)=>{if(init?.method==='POST'){posts++;assert.deepEqual(JSON.parse(init.body),{module_id:'mod-1',completed:true});return gate.promise;}return saved(path);});
 await f.controller.reload();const a=f.controller.progress(true);assert.equal(await f.controller.progress(false),false);assert.equal(await f.controller.submit(draft),false);assert.equal(await f.controller.reload(),false);assert.equal(f.state.busy,'progress');assert.deepEqual(f.state.progress,[]);assert.equal(posts,1);
 gate.resolve(Response.json({success:true}));assert.equal(await a,true);assert.deepEqual(f.state.progress,[true]);assert.equal(f.state.busy,null);
});
test('uncertain save retains external draft, requires reload and reuses explicit submission request ID',async()=>{
 let posts=0;const bodies=[];const f=fixture(async(path,init)=>{if(init?.method==='POST'){bodies.push(JSON.parse(init.body));if(++posts===1)throw Error('lost acknowledgement');return Response.json({success:true,submission:{...draft,id:1,module_id:'mod-1',status:'submitted'}});}return saved(path);});
 const before=structuredClone(draft);await f.controller.reload();assert.equal(await f.controller.submit(draft),false);assert.deepEqual(draft,before);assert.deepEqual(f.state.submissions,[]);assert.equal(f.state.ready,false);assert.match(f.state.error,/draft is kept/);assert.equal(await f.controller.submit(draft),false);await f.controller.reload();assert.equal(await f.controller.submit(draft),true);assert.equal(bodies[0].request_id,bodies[1].request_id);assert.equal(f.state.submissions.length,1);
});
test('submission receipts must match module, positive ID and recognized status',async()=>{
 for(const submission of [null,{id:1,module_id:'mod-2',status:'submitted'},{id:0,module_id:'mod-1',status:'submitted'},{id:1,module_id:'mod-1',status:'anything'}]){
  const f=fixture(async(path,init)=>init?.method==='POST'?Response.json({success:true,submission}):saved(path));await f.controller.reload();assert.equal(await f.controller.submit(draft),false);assert.equal(f.state.ready,false);assert.deepEqual(f.state.submissions,[]);
 }
});
test('navigation cancellation aborts reads and suppresses delayed read callbacks and finalizers',async()=>{
 const gate=deferred(),signals=[];const f=fixture(async(path,init)=>{signals.push(init.signal);await gate.promise;return saved(path);});const a=f.controller.reload();f.controller.cancel();const count=f.state.events.length;assert.ok(signals.every(s=>s.aborted));gate.resolve();assert.equal(await a,false);assert.equal(f.state.events.length,count);
});
test('effect replay can reload; old read finalizer cannot release newer request ownership',async()=>{
 const old=deferred(),fresh=deferred();let calls=0;const f=fixture(async path=>{await (++calls<=2?old.promise:fresh.promise);return saved(path);});const a=f.controller.reload();f.controller.cancel();const b=f.controller.reload();old.resolve();await a;assert.equal(f.state.busy,'load');assert.equal(await f.controller.reload(),false);fresh.resolve();assert.equal(await b,true);assert.equal(f.state.ready,true);assert.equal(f.state.snapshots.length,1);
});
test('old save JSON/finalizer cannot publish reward or unlock a new module visit',async()=>{
 const entered=deferred(),gate=deferred();let signal;const old=fixture(async(path,init)=>{if(init?.method==='POST'){signal=init.signal;return {ok:true,json:()=>{entered.resolve();return gate.promise;}};}return saved(path);});await old.controller.reload();const a=old.controller.progress(true);await entered.promise;old.controller.cancel();const count=old.state.events.length;
 const nextGate=deferred();const next=fixture(async path=>{await nextGate.promise;return saved(path);},'mod-2');const b=next.controller.reload();gate.resolve({success:true});assert.equal(await a,false);assert.equal(signal.aborted,true);assert.equal(old.state.events.length,count);assert.deepEqual(old.state.progress,[]);assert.equal(next.state.busy,'load');assert.equal(await next.controller.progress(true),false);nextGate.resolve();assert.equal(await b,true);
});
test('cancellation during saved JSON decoding suppresses partial publication',async()=>{
 const entered=deferred(),gate=deferred();const f=fixture(async path=>path==='/api/progress'?{ok:true,json:()=>{entered.resolve();return gate.promise;}}:saved(path));const a=f.controller.reload();await entered.promise;f.controller.cancel();gate.resolve({progress:[{module_id:'mod-1',completed:1}]});assert.equal(await a,false);assert.deepEqual(f.state.snapshots,[]);
});
test('failed progress HTTP/receipt leaves confirmed progress untouched until recovery',async()=>{
 for(const response of [new Response('',{status:503}),Response.json({success:false}),new Response('bad-json')]){
  const f=fixture(async(path,init)=>init?.method==='POST'?response:saved(path));await f.controller.reload();assert.equal(await f.controller.progress(true),false);assert.deepEqual(f.state.progress,[]);assert.equal(f.state.ready,false);assert.equal(f.state.busy,null);assert.match(f.state.error,/Progress save was not confirmed/);
 }
});

test('same-module receipt must confirm every submitted evidence field before publication or recovery',async()=>{
 for(const field of ['github_url','explanation','terminal_output']){
  let mismatch=true;const f=fixture(async(path,init)=>init?.method==='POST'?Response.json({success:true,submission:{id:17,module_id:'mod-1',status:'submitted',...draft,[field]:mismatch?'Different evidence':draft[field]}}):saved(path));
  await f.controller.reload();assert.equal(await f.controller.submit(draft),false,field);assert.deepEqual(f.state.submissions,[]);assert.equal(f.state.ready,false);assert.match(f.state.error,/not confirmed/);assert.equal(await f.controller.submit(draft),false);
  mismatch=false;assert.equal(await f.controller.reload(),true);assert.equal(await f.controller.submit(draft),true);assert.equal(f.state.submissions[0][field],draft[field]);
 }
});
test('missing receipt evidence cannot confirm a lab; response compares captured request despite caller mutation',async()=>{
 const missing=fixture(async(path,init)=>init?.method==='POST'?Response.json({success:true,submission:{id:18,module_id:'mod-1',status:'submitted'}}):saved(path));await missing.controller.reload();assert.equal(await missing.controller.submit(draft),false);assert.equal(missing.state.submissions.length,0);
 const gate=deferred();let sent;const f=fixture(async(path,init)=>{if(init?.method==='POST'){sent=JSON.parse(init.body);return gate.promise;}return saved(path);});await f.controller.reload();const input={...draft};const pending=f.controller.submit(input);input.explanation='Changed externally after dispatch';gate.resolve(Response.json({success:true,submission:{...sent,id:19,status:'submitted'}}));assert.equal(await pending,true);assert.equal(f.state.submissions[0].explanation,draft.explanation);
});


test('a stalled module read offers reload without publishing the late snapshot',{timeout:1200},async t=>{
 const keep=setInterval(()=>{},100);
 t.after(()=>clearInterval(keep));
 t.mock.timers.enable({apis:['setTimeout']});
 const late=deferred(),entered=deferred();
 let oldSignal,stall=true;
 const f=fixture(async (path,options)=>{
  if(!stall||path!=='/api/progress')return saved(path);
  oldSignal=options.signal;
  return {ok:true,json:()=>{entered.resolve();return late.promise;}};
 });
 const first=f.controller.reload();
 await entered.promise;
 t.mock.timers.tick(29_999);
 assert.equal(f.state.busy,'load');
 t.mock.timers.tick(1);
 assert.equal(await first,false);
 assert.equal(oldSignal.aborted,true);
 assert.equal(f.state.busy,null);
 assert.match(f.state.error,/Reload saved learning/);
 assert.equal(f.state.ready,false);
 stall=false;
 assert.equal(await f.controller.reload(),true);
 late.resolve({progress:[{module_id:'mod-1',completed:1}]});
 await new Promise(setImmediate);
 assert.deepEqual(f.state.snapshots,[{completed:false,submission:null}]);
 assert.equal(f.state.error,null);
});

test('a stalled submission blocks replay until a fresh saved-learning read confirms the stored result',{timeout:1200},async t=>{
 const keep=setInterval(()=>{},100);
 t.after(()=>clearInterval(keep));
 t.mock.timers.enable({apis:['setTimeout']});
 const late=deferred();
 let posts=0, signal, committed=false;
 const submission={...draft,id:8,module_id:'mod-1',status:'submitted'};
 const f=fixture(async (path,options)=>{
  if(options.method==='POST'){posts++;signal=options.signal;return late.promise;}
  if(path==='/api/submissions'&&committed)return Response.json({submissions:[submission]});
  return saved(path);
 });
 assert.equal(await f.controller.reload(),true);
 const pending=f.controller.submit(draft);
 t.mock.timers.tick(30_000);
 assert.equal(await pending,false);
 assert.equal(signal.aborted,true);
 assert.equal(f.state.busy,null);
 assert.match(f.state.error,/Submission save was not confirmed. Your draft is kept/);
 assert.equal(await f.controller.submit(draft),false);
 assert.equal(posts,1);
 committed=true;
 assert.equal(await f.controller.reload(),true);
 late.resolve(Response.json({success:true,submission}));
 await new Promise(setImmediate);
 assert.deepEqual(f.state.snapshots.at(-1),{completed:false,submission});
 assert.deepEqual(f.state.submissions,[]);
 assert.equal(posts,1);
});
