type Message={role:'user'|'assistant';content:string};
type Session={id:string;title:string};
type Snapshot={sessions:Session[];sessionId:string;messages:Message[]};
const text=(v:any,max:number)=>typeof v==='string'&&!!v.trim()&&v.length<=max;
export function chatSessions(data:any):Session[]{
 if(!Array.isArray(data?.sessions)||data.sessions.length>500||data.sessions.some((s:any)=>!s||!text(s.id,200)||!text(s.title,500))||new Set(data.sessions.map((s:any)=>s.id)).size!==data.sessions.length)throw Error('Invalid sessions');
 return data.sessions.map((s:any)=>({id:s.id,title:s.title}));
}
export function chatHistory(data:any):Message[]{
 if(!Array.isArray(data?.history)||data.history.length>1000||data.history.some((m:any)=>!m||!['user','assistant'].includes(m.role)||!text(m.content,20000)))throw Error('Invalid history');
 return data.history.map((m:any)=>({role:m.role,content:m.content}));
}
// The server answers these before it saves or sends anything, so the conversation on screen is still current.
class ChatRefused extends Error{}
const refusals:Record<string,string>={
 AI_LIMIT_REACHED:'Daily AI usage limit reached. Your question is kept; try again after the daily reset.',
 AI_DISABLED:'AI service is not enabled. Your question is kept and was not sent.',
 AI_USAGE_UNAVAILABLE:'AI usage could not be checked. Your question is kept and was not sent; try again later.',
};
export function createChatLifecycle(moduleId:string,request:typeof fetch,events:{busy:(v:boolean)=>void;ready:(v:boolean)=>void;error:(v:string|null)=>void;snapshot:(v:Snapshot)=>void;answered:(question:string)=>void}){
 let owner:AbortController|null=null,ready=false;
 let saved:Snapshot={sessions:[],sessionId:'',messages:[]};
 const base=`/api/chat/sessions/${encodeURIComponent(moduleId)}`;
 async function run(work:(read:(path:string,init?:RequestInit)=>Promise<any>,check:()=>void)=>Promise<void>,needsReady=true){
  if(owner||(needsReady&&!ready))return false;
  const c=new AbortController();owner=c;const current=()=>owner===c&&!c.signal.aborted;
  const check=()=>{if(!current())throw Error('Cancelled chat action');};
  const read=async(path:string,init?:RequestInit)=>{const r=await request(path,{...init,signal:c.signal});check();if(!r.ok){const refusal=refusals[(await r.json().catch(()=>null))?.code];check();throw refusal?new ChatRefused(refusal):Error('Chat request failed');}const data=await r.json();check();return data;};
  events.busy(true);events.error(null);
  try{await work(read,check);check();return true;}
  catch(error){if(current()&&error instanceof ChatRefused)events.error(error.message);else if(current()){ready=false;events.ready(false);events.error('Chat action was not confirmed. Your question and previous conversation are kept. Reload saved chat before retrying; a cancelled send may already be saved.');}return false;}
  finally{if(current()){owner=null;c.abort();events.busy(false);}}
 }
 const publish=(snapshot:Snapshot)=>{saved=snapshot;ready=true;events.snapshot(snapshot);events.ready(true);};
 const historyPath=(id:string)=>`/api/chat/${encodeURIComponent(moduleId)}?sessionId=${encodeURIComponent(id)}`;
 const post=(body:unknown)=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 return {
  load:()=>run(async read=>{const sessions=chatSessions(await read(base));const sessionId=sessions.some(s=>s.id===saved.sessionId)?saved.sessionId:sessions[0]?.id??'';const messages=sessionId?chatHistory(await read(historyPath(sessionId))):[];publish({sessions,sessionId,messages});},false),
  select:(sessionId:string)=>run(async read=>{if(!saved.sessions.some(s=>s.id===sessionId))throw Error('Unknown session');const messages=chatHistory(await read(historyPath(sessionId)));publish({...saved,sessionId,messages});}),
  create:(title:string)=>run(async read=>{const data=await read(base,post({title}));if(data?.success!==true)throw Error('Unconfirmed session');const [session]=chatSessions({sessions:[data.session]});publish({sessions:[session,...saved.sessions.filter(s=>s.id!==session.id)],sessionId:session.id,messages:[]});}),
  remove:(sessionId:string)=>run(async read=>{if(!saved.sessions.some(s=>s.id===sessionId))throw Error('Unknown session');const data=await read(`/api/chat/sessions/${encodeURIComponent(sessionId)}`,{method:'DELETE'});if(data?.success!==true)throw Error('Unconfirmed delete');const sessions=saved.sessions.filter(s=>s.id!==sessionId),selected=saved.sessionId===sessionId?sessions[0]?.id??'':saved.sessionId;const messages=selected===saved.sessionId?saved.messages:selected?chatHistory(await read(historyPath(selected))):[];publish({sessions,sessionId:selected,messages});}),
  send:(question:string,context:string)=>run(async(read,check)=>{
   if(!text(question,4000))throw Error('Invalid question');
   const snapshot=saved,data=await read('/api/chat',post({question,context,moduleId,sessionId:snapshot.sessionId}));
   if(!text(data?.answer,20000)||!text(data.sessionId,200)||(snapshot.sessionId&&data.sessionId!==snapshot.sessionId))throw Error('Invalid answer receipt');
   let sessions=snapshot.sessions,warning=false;
   try{sessions=chatSessions(await read(base));if(!sessions.some(s=>s.id===data.sessionId))throw Error('Session missing');}catch{check();warning=true;}
   check();publish({sessions,sessionId:data.sessionId,messages:[...snapshot.messages,{role:'user',content:question},{role:'assistant',content:data.answer}]});events.answered(question);
   if(warning){ready=false;events.ready(false);events.error('Answer confirmed, but session list could not be refreshed. Reload saved chat before switching sessions.');}
  }),
  pending:()=>owner!==null,
  cancel:()=>{const c=owner;owner=null;c?.abort();ready=false;},
 };
}
