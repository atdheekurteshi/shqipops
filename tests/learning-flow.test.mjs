import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createServer} from 'node:net';
import Database from 'better-sqlite3';
import {readLearningState,writeLearning} from '../.test-build/learningState.mjs';
async function start(t,dir){
 const own=!dir;dir??=await mkdtemp(join(tmpdir(),'shqipops-learning-'));
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const child=spawn(process.execPath,[resolve('dist/server.cjs')],{cwd:dir,env:{...process.env,NODE_ENV:'production',PORT:String(port),JWT_SECRET:'local-learning-regression-secret-at-least-32-characters',GEMINI_API_KEY:'',AI_ENABLED:'false',STRIPE_SECRET_KEY:'',STRIPE_WEBHOOK_SECRET:''},stdio:['ignore','pipe','pipe']});
 const stop=async()=>{if(child.exitCode===null && child.signalCode===null){child.kill();await new Promise(r=>child.once('exit',r));}};
 t.after(async()=>{await stop();if(own)await rm(dir,{recursive:true,force:true});});
 await new Promise((accept,reject)=>{const timer=setTimeout(()=>reject(Error('startup timeout')),10000);child.once('exit',code=>{clearTimeout(timer);reject(Error(`server exit ${code}`));});child.stdout.on('data',d=>{if(d.toString().includes('Server running')){clearTimeout(timer);accept();}});});
 const base=`http://127.0.0.1:${port}`;const post=(path,body,token)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body)});
 const register=async name=>(await post('/api/auth/register',{name,email:name+'@example.invalid',password:'local-learning-password'})).json();
 const request=token=>(path,init={})=>fetch(base+path,{...init,headers:{authorization:`Bearer ${token}`,...init.headers}});
 return{dir,stop,post,register,request};
}
const submission=(request_id='local-request-001')=>({module_id:'mod-1',github_url:'https://github.com/fixture/repo',explanation:'Fixture explanation',terminal_output:'Fixture output',request_id});
test('registered learner completion → saved reload → process restart → explicit reset',async t=>{
 const s=await start(t),u=await s.register('learner');
 // Completion requires an approved project submission; self-marking without one is refused.
 assert.equal((await s.post('/api/progress',{module_id:'mod-1',completed:true},u.token)).status,403);
 {const db=new Database(join(s.dir,'devops.db'));db.prepare("INSERT INTO submissions(user_id,module_id,github_url,explanation,status) VALUES(?,'mod-1','https://github.com/fixture/repo','Fixture','approved')").run(u.user.id);db.close();}
 assert.equal((await s.post('/api/progress',{module_id:'mod-1',completed:true},u.token)).status,200);
 assert.equal((await readLearningState('mod-1',s.request(u.token))).completed,true);assert.equal((await readLearningState('mod-2',s.request(u.token))).completed,false);
 await s.stop();const again=await start(t,s.dir);assert.equal((await readLearningState('mod-1',again.request(u.token))).completed,true);
 assert.equal((await again.post('/api/progress',{module_id:'mod-1',completed:false},u.token)).status,200);assert.equal((await readLearningState('mod-1',again.request(u.token))).completed,false);
});
test('new submissions retry once per key, conflicting retry rejects; latest and owner isolation reload correctly',async t=>{
 const s=await start(t),a=await s.register('submit-a'),b=await s.register('submit-b');
 const first=await writeLearning('/api/submissions',submission(),s.request(a.token));const replay=await writeLearning('/api/submissions',submission(),s.request(a.token));assert.equal(replay.submission.id,first.submission.id);
 assert.equal((await s.post('/api/submissions',{...submission(),explanation:'different'},a.token)).status,409);
 const second=await writeLearning('/api/submissions',submission('local-request-002'),s.request(a.token));assert.equal((await readLearningState('mod-1',s.request(a.token))).submission.id,second.submission.id);
 assert.equal((await readLearningState('mod-1',s.request(b.token))).submission,null);
 assert.equal((await s.post('/api/submissions',submission(),b.token)).status,200);
 const db=new Database(join(s.dir,'devops.db'));assert.equal(db.prepare('SELECT COUNT(*) n FROM submissions WHERE user_id=?').get(a.user.id).n,2);db.close();
});
test('instructor approval atomically updates submission and learner progress; student cannot review',async t=>{
 const s=await start(t),u=await s.register('review-learner'),admin=await s.register('review-admin');const item=await writeLearning('/api/submissions',submission(),s.request(u.token));
 const path=`/api/admin/submissions/${item.submission.id}/review`;assert.equal((await s.post(path,{status:'approved'},u.token)).status,403);
 const db=new Database(join(s.dir,'devops.db'));db.prepare("UPDATE users SET role='admin' WHERE id=?").run(admin.user.id);db.close();
 assert.equal((await s.post(path,{status:'approved',admin_feedback:'Fixture reviewed'},admin.token)).status,200);const saved=await readLearningState('mod-1',s.request(u.token));assert.equal(saved.completed,true);assert.equal(saved.submission.status,'approved');
 const login=await s.post('/api/auth/login',{email:'review-learner@example.invalid',password:'local-learning-password'});assert.equal((await readLearningState('mod-1',s.request((await login.json()).token))).submission.status,'approved');
});
test('failed progress insert rolls back instructor approval as one transaction',async t=>{
 const s=await start(t),u=await s.register('rollback-user'),admin=await s.register('rollback-admin');const item=await writeLearning('/api/submissions',submission(),s.request(u.token));const db=new Database(join(s.dir,'devops.db'));db.prepare("UPDATE users SET role='admin' WHERE id=?").run(admin.user.id);
 db.exec("CREATE TRIGGER fixture_fail_progress BEFORE INSERT ON progress BEGIN SELECT RAISE(ABORT,'fixture failure'); END;");
 assert.equal((await s.post(`/api/admin/submissions/${item.submission.id}/review`,{status:'approved'},admin.token)).status,503);assert.equal(db.prepare('SELECT status FROM submissions WHERE id=?').get(item.submission.id).status,'submitted');assert.equal(db.prepare('SELECT COUNT(*) n FROM progress').get().n,0);db.close();
});
test('unknown modules, nonboolean progress, invalid submissions and review statuses cannot write',async t=>{
 const s=await start(t),u=await s.register('validation');
 for(const body of [{module_id:'unknown',completed:true},{module_id:'mod-1',completed:'false'},{module_id:[],completed:true}])assert.equal((await s.post('/api/progress',body,u.token)).status,400);
 for(const body of [{...submission(),module_id:'unknown'},{...submission(),github_url:'javascript:alert(1)'},{...submission(),github_url:'https://github.com.evil.test/a/b'},{...submission(),explanation:' '},{...submission(),terminal_output:'x'.repeat(20001)}])assert.equal((await s.post('/api/submissions',body,u.token)).status,400);
 const db=new Database(join(s.dir,'devops.db'));db.prepare("UPDATE users SET role='admin' WHERE id=?").run(u.user.id);assert.equal((await s.post('/api/admin/submissions/1/review',{status:'anything'},u.token)).status,400);assert.equal((await s.post('/api/admin/submissions/999/review',{status:'approved'},u.token)).status,404);assert.equal(db.prepare('SELECT COUNT(*) n FROM submissions').get().n,0);db.close();
});
test('client rejects HTTP/malformed saved state and resolves latest without mutating response fixtures',async()=>{
 await assert.rejects(readLearningState('mod-1',async()=>new Response('',{status:503})));
 for(const data of [{progress:'bad'},{progress:[{module_id:'mod-1',completed:'false'}]}])await assert.rejects(readLearningState('mod-1',async path=>Response.json(path==='/api/progress'?data:{submissions:[]})));
 const rows=[{id:1,module_id:'mod-1',status:'submitted'},{id:3,module_id:'mod-1',status:'rejected'},{id:2,module_id:'mod-2',status:'approved'}];
 const result=await readLearningState('mod-1',async path=>Response.json(path==='/api/progress'?{progress:[]}:{submissions:rows}));assert.equal(result.completed,false);assert.equal(result.submission.id,3);assert.deepEqual(rows.map(x=>x.id),[1,3,2]);
});
test('failed or uncertain client save never reports success and retains input object',async()=>{
 const body=submission(),initial=structuredClone(body);
 for(const transport of [async()=>new Response('',{status:500}),async()=>Response.json({success:false}),async()=>new Response('not-json'),async()=>{throw Error('lost acknowledgment');}])await assert.rejects(writeLearning('/api/submissions',body,transport));assert.deepEqual(body,initial);
});
