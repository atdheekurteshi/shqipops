import {test} from 'node:test';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createServer} from 'node:net';
import {createAiBudget,validAiInput} from '../.test-build/aiBudget.mjs';
const enabled={AI_ENABLED:'true',GEMINI_API_KEY:'local-stub-only',AI_DAILY_USER_LIMIT:'2',AI_DAILY_GLOBAL_LIMIT:'3'};
async function start(t,options={}){
 const dir=options.dir ?? await mkdtemp(join(tmpdir(),'shqipops-ai-budget-'));
 const reservation=createServer();await new Promise(r=>reservation.listen(0,'127.0.0.1',r));const port=reservation.address().port;await new Promise(r=>reservation.close(r));
 const child=spawn(process.execPath,[resolve('.test-build/ai-server.cjs')],{cwd:dir,env:{...process.env,NODE_ENV:'production',PORT:String(port),JWT_SECRET:'local-quota-fixture-secret-at-least-32-characters',STRIPE_SECRET_KEY:'',STRIPE_WEBHOOK_SECRET:'',...enabled,...options.env,AI_STUB_CALL_FILE:join(dir,'provider-calls.txt')},stdio:['ignore','pipe','pipe']});
 const stop=async()=>{if(child.exitCode===null && child.signalCode===null){child.kill();await new Promise(r=>child.once('exit',r));}};
 t.after(async()=>{await stop();if(!options.dir)await rm(dir,{recursive:true,force:true});});
 await new Promise((accept,reject)=>{const timer=setTimeout(()=>reject(Error('startup timeout')),10000);child.once('exit',code=>{clearTimeout(timer);reject(Error(`exit ${code}`));});child.stdout.on('data',d=>{if(d.toString().includes('Server running')){clearTimeout(timer);accept();}});});
 const base=`http://127.0.0.1:${port}`;const post=(path,body,token)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body)});
 const register=async name=>(await post('/api/auth/register',{name,email:name+'@example.invalid',password:'local-quota-password'})).json();
 return{dir,post,register,stop,get:(path,token)=>fetch(base+path,{headers:token?{authorization:`Bearer ${token}`}:{}}),calls:async()=>{try{return(await readFile(join(dir,'provider-calls.txt'),'utf8')).trim().split('\n').length;}catch{return 0;}}};
}
const routes=[['/api/chat',{moduleId:'mod-1',question:'Fixture question'}],['/api/terminal',{command:'pwd',history:[]}],['/api/ai/explain-command',{command:'pwd',output:'fixture'}],['/api/ai/review-submission',{moduleTitle:'Fixture',explanation:'Fixture explanation'}],['/api/ai/quiz',{moduleTitle:'Fixture',topic:'Fixture'}],['/api/ai/roadmap',{targetGoal:'Fixture',completedModules:[]}]];
test('disabled/malformed configuration fails closed without inserting usage rows',()=>{
 for(const env of [{},{...enabled,AI_ENABLED:'false'},{...enabled,GEMINI_API_KEY:''},{...enabled,AI_DAILY_USER_LIMIT:'0'},{...enabled,AI_DAILY_GLOBAL_LIMIT:'-1'},{...enabled,AI_DAILY_USER_LIMIT:'Infinity'}]){
  const db=new Database(':memory:');const b=createAiBudget(db,env);assert.equal(b.reserve(1).status,503);assert.equal(db.prepare('SELECT COUNT(*) n FROM ai_usage_daily').get().n,0);db.close();
 }
});
test('atomic reservations enforce user and global limits; UTC rollover preserves prior day',()=>{
 const db=new Database(':memory:');let now=new Date('2026-11-12T23:59:59Z');const b=createAiBudget(db,enabled,()=>now);
 assert.equal(b.reserve(1).ok,true);assert.equal(b.reserve(1).ok,true);assert.equal(b.reserve(1).status,429);assert.equal(b.reserve(2).ok,true);assert.equal(b.reserve(3).status,429);assert.equal(b.usage(1).used,2);
 now=new Date('2026-11-13T00:00:00Z');assert.equal(b.usage(1).used,0);assert.equal(b.reserve(1).ok,true);assert.equal(db.prepare("SELECT attempts FROM ai_usage_daily WHERE scope='global' AND day='2026-11-12'").get().attempts,3);db.close();
});
test('all six HTTP routes default disabled: zero provider calls, no chat/progress mutations',async t=>{
 const s=await start(t,{env:{AI_ENABLED:'false'}}),u=await s.register('disabled');
 for(const [path,body] of routes){assert.equal((await s.post(path,body,u.token)).status,503,path);}
 assert.equal(await s.calls(),0);const db=new Database(join(s.dir,'devops.db'));for(const table of ['chat_history','chat_sessions','ai_usage_daily','progress'])assert.equal(db.prepare(`SELECT COUNT(*) n FROM ${table}`).get().n,0);db.close();
});
test('six routes share one quota; invalid input/anonymous calls do not consume attempts',async t=>{
 const s=await start(t,{env:{AI_DAILY_USER_LIMIT:'6',AI_DAILY_GLOBAL_LIMIT:'6'}}),u=await s.register('shared');
 assert.equal((await s.post('/api/ai/roadmap',{})).status,401);
 assert.equal((await s.post('/api/chat',{moduleId:'mod-1',question:'x'.repeat(8001)},u.token)).status,400);
 assert.equal((await s.post('/api/ai/quiz',{moduleTitle:[],topic:'x'},u.token)).status,400);
 for(const [path,body] of routes)assert.equal((await s.post(path,body,u.token)).status,200,path);
 assert.equal(await s.calls(),6);const blocked=await s.post('/api/terminal',{command:'pwd'},u.token);assert.equal(blocked.status,429);assert.ok(Number(blocked.headers.get('retry-after'))>0);assert.equal(await s.calls(),6);
 const usage=await(await s.get('/api/ai/usage',u.token)).json();assert.equal(usage.used,6);assert.equal(usage.remaining,0);assert.equal('globalLimit' in usage,false);
});
test('parallel requests across accounts cannot exceed the shared global limit',async t=>{
 const s=await start(t,{env:{AI_DAILY_USER_LIMIT:'20',AI_DAILY_GLOBAL_LIMIT:'3'}});const a=await s.register('parallel-a'),b=await s.register('parallel-b');
 const responses=await Promise.all(Array.from({length:12},(_,i)=>s.post('/api/ai/roadmap',{},i%2?a.token:b.token)));
 assert.equal(responses.filter(r=>r.status===200).length,3);assert.equal(responses.filter(r=>r.status===429).length,9);assert.equal(await s.calls(),3);
});
test('usage persists through process restart and does not leak another user usage',async t=>{
 const s=await start(t,{env:{AI_DAILY_USER_LIMIT:'1'}}),u=await s.register('restart');assert.equal((await s.post('/api/terminal',{command:'pwd'},u.token)).status,200);await s.stop();
 const restarted=await start(t,{dir:s.dir,env:{AI_DAILY_USER_LIMIT:'1'}});assert.equal((await restarted.post('/api/terminal',{command:'pwd'},u.token)).status,429);assert.equal((await(await restarted.get('/api/ai/usage',u.token)).json()).used,1);
 const other=await restarted.register('independent');assert.equal((await(await restarted.get('/api/ai/usage',other.token)).json()).used,0);assert.equal(await restarted.calls(),1);
});
test('provider failure retains charged attempt and never invents approval or chat history',async t=>{
 const s=await start(t,{env:{AI_STUB_MODE:'fail'}}),u=await s.register('failure');
 assert.equal((await s.post('/api/chat',{moduleId:'mod-1',question:'keep question'},u.token)).status,500);
 const failed=await s.post('/api/ai/review-submission',{moduleTitle:'Fixture',explanation:'Fixture'},u.token);assert.equal(failed.status,500);const data=await failed.json();assert.equal(data.review,undefined);
 const db=new Database(join(s.dir,'devops.db'));assert.equal(db.prepare('SELECT COUNT(*) n FROM chat_history').get().n,0);db.close();assert.equal((await(await s.get('/api/ai/usage',u.token)).json()).used,2);assert.equal(await s.calls(),2);
});
test('database reservation failure and malformed payloads fail before downstream work',()=>{
 const db=new Database(':memory:');const b=createAiBudget(db,enabled);db.close();assert.throws(()=>b.reserve(1));
 for(const [kind,body] of [['terminal',{command:'pwd',history:[null]}],['chat',{question:'q',moduleId:'x',context:[]}],['roadmap',{completedModules:'all'}],['review',{moduleTitle:'x',explanation:' '.repeat(3)}],['quiz',{moduleTitle:'x',topic:'x',language:'bad'}]])assert.equal(validAiInput(kind,body),false);
});
