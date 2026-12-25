// Password reset, data export, account deletion and response headers against the built server.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {createServer} from 'node:net';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import Database from 'better-sqlite3';

const listen=server=>new Promise(ready=>server.listen(0,'127.0.0.1',()=>ready(server.address().port)));

/** The few SMTP commands nodemailer sends; keeps every received message. */
async function startMailbox(t){
 const messages=[];
 const server=createServer(socket=>{
  let data=null,buffer='';
  const say=line=>socket.write(line+'\r\n');
  say('220 fixture');
  socket.on('error',()=>{});
  socket.on('data',chunk=>{
   buffer+=chunk;
   for(let end;(end=buffer.indexOf('\r\n'))>=0;){
    const line=buffer.slice(0,end);buffer=buffer.slice(end+2);
    if(data){if(line==='.'){messages.push(data.join('\n').replace(/=\n/g,'').replace(/=3D/g,'='));data=null;say('250 stored');}else data.push(line);}
    else if(/^DATA/i.test(line)){data=[];say('354 go on');}
    else if(/^QUIT/i.test(line)){say('221 bye');socket.end();}
    else say('250 ok');
   }
  });
 });
 const port=await listen(server);t.after(()=>server.close());
 return {url:`smtp://127.0.0.1:${port}`,messages,async next(count){for(let i=0;i<100&&messages.length<count;i++)await new Promise(r=>setTimeout(r,50));assert.equal(messages.length,count);return messages[count-1];}};
}
async function start(t,env={}){
 const directory=await mkdtemp(join(tmpdir(),'shqipops-account-')),free=createServer(),port=await listen(free);await new Promise(r=>free.close(r));
 const child=spawn(process.execPath,[resolve('dist/server.cjs')],{cwd:directory,stdio:['ignore','pipe','pipe'],env:{...process.env,NODE_ENV:'production',PORT:String(port),DB_PATH:join(directory,'app.db'),JWT_SECRET:'local-regression-test-secret-at-least-32-characters',APP_ORIGIN:'https://shqipops.example',AUTH_RATE_LIMIT:'100',SMTP_URL:'',MAIL_FROM:'',STRIPE_SECRET_KEY:'',GEMINI_API_KEY:'',...env}});
 let log='';child.stderr.on('data',text=>{log+=text;});
 t.after(async()=>{if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r));}await rm(directory,{recursive:true,force:true});});
 await new Promise((ready,fail)=>{child.stdout.on('data',text=>{log+=text;if(String(text).includes('Server running'))ready();});child.once('exit',code=>fail(Error(`Server exited ${code}: ${log}`)));});
 const call=(path,token,body)=>fetch(`http://127.0.0.1:${port}${path}`,{method:body?'POST':'GET',headers:{...(body&&{'content-type':'application/json'}),...(token&&{authorization:`Bearer ${token}`})},body:body&&JSON.stringify(body)});
 const register=async(email,name='Fixture learner')=>(await call('/api/auth/register',null,{name,email,password:'first-password'})).json();
 const db=new Database(join(directory,'app.db'));t.after(()=>db.close());
 return {call,register,db,directory,log:()=>log};
}
const tokenIn=text=>text.match(/https:\/\/shqipops\.example\/reset-password#token=([\w-]+)/)?.[1];

test('a reset link arrives by email, works once, and ends every older session',async t=>{
 const mailbox=await startMailbox(t),s=await start(t,{SMTP_URL:mailbox.url,MAIL_FROM:'ShqipOps <no-reply@shqipops.example>'});
 const account=await s.register('learner@example.invalid'),other=await s.register('other@example.invalid');
 assert.equal((await s.call('/api/auth/forgot-password',null,{email:'Learner@Example.invalid',language:'sq'})).status,200);
 const mail=await mailbox.next(1),token=tokenIn(mail);
 assert.ok(token,mail);assert.match(mail,/To: learner@example\.invalid/);
 assert.ok(!JSON.stringify(s.db.prepare('SELECT * FROM password_resets').all()).includes(token),'only a hash of the token is stored');

 assert.equal((await s.call('/api/auth/reset-password',null,{token,password:'short'})).status,400);
 assert.equal((await s.call('/api/auth/reset-password',null,{token:token+'x',password:'second-password'})).status,400);
 assert.equal((await s.call('/api/auth/me',account.token)).status,200);
 assert.equal((await s.call('/api/auth/reset-password',null,{token,password:'second-password'})).status,200);

 assert.equal((await s.call('/api/auth/me',account.token)).status,401);
 assert.equal((await s.call('/api/auth/me',other.token)).status,200);
 assert.equal((await s.call('/api/auth/login',null,{email:'learner@example.invalid',password:'first-password'})).status,401);
 const login=await s.call('/api/auth/login',null,{email:'learner@example.invalid',password:'second-password'});
 assert.equal(login.status,200);assert.equal((await s.call('/api/auth/me',(await login.json()).token)).status,200);
 assert.equal((await s.call('/api/auth/reset-password',null,{token,password:'third-password'})).status,400);
 assert.ok(!s.log().includes('example.invalid'),'email addresses stay out of the log');
});

test('the answer does not reveal whether an account exists, repeats send no second email, expired links fail',async t=>{
 const mailbox=await startMailbox(t),s=await start(t,{SMTP_URL:mailbox.url,MAIL_FROM:'no-reply@shqipops.example'});
 await s.register('learner@example.invalid');
 const known=await s.call('/api/auth/forgot-password',null,{email:'learner@example.invalid'}),unknown=await s.call('/api/auth/forgot-password',null,{email:'nobody@example.invalid'});
 assert.deepEqual([known.status,await known.json()],[unknown.status,await unknown.json()]);
 const token=tokenIn(await mailbox.next(1));
 assert.equal((await s.call('/api/auth/forgot-password',null,{email:'learner@example.invalid'})).status,200);
 await new Promise(r=>setTimeout(r,300));assert.equal(mailbox.messages.length,1);
 s.db.prepare('UPDATE password_resets SET expires_at=?').run(Date.now()-1);
 assert.equal((await s.call('/api/auth/reset-password',null,{token,password:'second-password'})).status,400);
});

test('without email set up, reset says so and the admin command prints a working link',async t=>{
 const s=await start(t);await s.register('learner@example.invalid');
 assert.equal((await s.call('/api/auth/forgot-password',null,{email:'learner@example.invalid'})).status,503);
 const run=email=>spawnSync(process.execPath,[resolve('dist/scripts/reset-link.cjs'),email],{encoding:'utf8',env:{...process.env,DB_PATH:join(s.directory,'app.db'),APP_ORIGIN:'https://shqipops.example'}});
 assert.equal(run('nobody@example.invalid').status,1);
 const token=tokenIn(run('learner@example.invalid').stdout);assert.ok(token);
 assert.equal((await s.call('/api/auth/reset-password',null,{token,password:'second-password'})).status,200);
});

test('export holds the caller’s own data only; deletion needs the password and removes everything but receipts',async t=>{
 const s=await start(t),a=await s.register('a@example.invalid','Learner A'),b=await s.register('b@example.invalid','Learner B');
 for(const {token,user} of [a,b]){
  const work={module_id:'mod-1',github_url:'https://github.com/fixture/repo',explanation:`Work of ${user.name}`,request_id:crypto.randomUUID()};
  assert.equal((await s.call('/api/submissions',token,work)).status,200);
  assert.equal((await s.call('/api/chat/sessions/mod-1',token,{title:'Chat'})).status,200);
  s.db.prepare("INSERT INTO chat_history(user_id,module_id,role,content,session_id) VALUES(?,'mod-1','user','Question','s')").run(user.id);
  s.db.prepare("INSERT INTO progress(user_id,module_id,completed) VALUES(?,'mod-1',1)").run(user.id);
  s.db.prepare("INSERT INTO ai_usage_daily(scope,subject,day,attempts) VALUES('user',?,'2026-12-25',2)").run(String(user.id));
  s.db.prepare("INSERT INTO checkout_receipts(id,user_id,amount,currency) VALUES(?,?,1900,'usd')").run(`cs_${user.id}`,user.id);
 }
 assert.equal((await s.call('/api/account/export')).status,401);
 const exported=await (await s.call('/api/account/export',a.token)).json(),text=JSON.stringify(exported);
 assert.equal(exported.account.email,'a@example.invalid');
 for(const part of ['progress','submissions','chat_sessions','chat_messages','payments','ai_usage'])assert.equal(exported[part].length,1,part);
 assert.ok(!text.includes('Learner B')&&!text.includes('b@example.invalid')&&!text.includes('$2'),'no other person and no password hash');

 assert.equal((await s.call('/api/account/delete',a.token,{password:'wrong'})).status,403);
 assert.equal((await s.call('/api/auth/me',a.token)).status,200);
 assert.equal((await s.call('/api/account/delete',a.token,{password:'first-password'})).status,200);
 assert.equal((await s.call('/api/auth/me',a.token)).status,401);
 // Every table with a user_id column, so a table added later without deletion support fails here.
 const tables=s.db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row=>row.name).filter(name=>s.db.pragma(`table_info(${name})`).some(column=>column.name==='user_id'));
 for(const table of tables){
  const count=id=>s.db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE user_id=?`).get(id).n;
  assert.equal(count(a.user.id),table==='checkout_receipts'?1:0,table);
  if(table!=='password_resets')assert.equal(count(b.user.id),1,`${table} of the other learner`);
 }
 assert.equal(s.db.prepare("SELECT COUNT(*) AS n FROM ai_usage_daily WHERE scope='user' AND subject=?").get(String(a.user.id)).n,0);
});

test('the only admin cannot delete their account; leaderboard needs a login and skips people without progress',async t=>{
 const s=await start(t),a=await s.register('a@example.invalid','Finisher'),b=await s.register('b@example.invalid','Newcomer');
 s.db.prepare("UPDATE users SET role='admin' WHERE id=?").run(a.user.id);
 assert.equal((await s.call('/api/account/delete',a.token,{password:'first-password'})).status,409);
 s.db.prepare("INSERT INTO progress(user_id,module_id,completed,completed_at) VALUES(?,'mod-1',1,'2026-12-25')").run(a.user.id);
 assert.equal((await s.call('/api/leaderboard')).status,401);
 assert.deepEqual((await (await s.call('/api/leaderboard',b.token)).json()).leaderboard,[{name:'Finisher',completed_count:1}]);
});

test('responses carry security headers, the session cookie is not sent cross-site, unknown API paths are 404',async t=>{
 const s=await start(t),response=await s.call('/healthz');
 const policy=response.headers.get('content-security-policy');
 assert.match(policy,/default-src 'self'/);assert.match(policy,/script-src 'self'(;|$)/);assert.match(policy,/frame-ancestors 'none'/);
 assert.equal(response.headers.get('x-content-type-options'),'nosniff');assert.ok(response.headers.get('strict-transport-security'));assert.equal(response.headers.get('x-powered-by'),null);
 const login=await s.call('/api/auth/register',null,{name:'Cookie',email:'c@example.invalid',password:'first-password'});
 assert.match(login.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Lax/);
 const missing=await s.call('/api/nothing');assert.equal(missing.status,404);assert.match(missing.headers.get('content-type'),/json/);
});
