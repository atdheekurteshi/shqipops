const limit = (value: string | undefined) => value && /^[1-9]\d{0,5}$/.test(value) && Number(value)<=100000 ? Number(value) : 0;
export function createAiBudget(db: any, env: Record<string,string|undefined> = process.env, now = () => new Date()) {
  db.exec(`CREATE TABLE IF NOT EXISTS ai_usage_daily (
    scope TEXT NOT NULL, subject TEXT NOT NULL, day TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(scope,subject,day))`);
  const day = () => now().toISOString().slice(0,10);
  const count = (scope:string,subject:string,date:string) => db.prepare('SELECT attempts FROM ai_usage_daily WHERE scope=? AND subject=? AND day=?').get(scope,subject,date)?.attempts ?? 0;
  const config = () => ({userLimit:limit(env.AI_DAILY_USER_LIMIT),globalLimit:limit(env.AI_DAILY_GLOBAL_LIMIT)});
  const enabled = () => {const c=config();return env.AI_ENABLED==='true' && !!env.GEMINI_API_KEY?.trim() && c.userLimit>0 && c.globalLimit>0;};
  return {
    usage(userId:number) {const c=config(),date=day(),used=count('user',String(userId),date);return {day:date,enabled:enabled(),limit:c.userLimit,used,remaining:Math.max(0,c.userLimit-used)};},
    reserve(userId:number) {
      if(!Number.isSafeInteger(userId) || userId<=0)throw new Error('Invalid account');
      if(!enabled())return {ok:false,status:503,code:'AI_DISABLED'};
      const date=day(),c=config();
      return db.transaction(()=>{
        if(count('user',String(userId),date)>=c.userLimit || count('global','all',date)>=c.globalLimit)return {ok:false,status:429,code:'AI_LIMIT_REACHED'};
        const add=db.prepare('INSERT INTO ai_usage_daily(scope,subject,day,attempts) VALUES(?,?,?,1) ON CONFLICT(scope,subject,day) DO UPDATE SET attempts=attempts+1');
        add.run('user',String(userId),date);add.run('global','all',date);
        return {ok:true,status:200,code:'AI_RESERVED'};
      }).immediate();
    }
  };
}
export function validAiInput(kind:string,body:any) {
  if(!body || typeof body!=='object' || Array.isArray(body) || JSON.stringify(body).length>32768)return false;
  const text=(key:string,max:number,required=false)=>body[key]===undefined ? !required : typeof body[key]==='string' && body[key].length<=max && (!required || !!body[key].trim());
  if(!text('language',2) || (body.language!==undefined && !['sq','en'].includes(body.language)))return false;
  if(kind==='chat')return text('question',8000,true) && text('context',16000) && text('moduleId',128,true) && text('sessionId',256);
  if(kind==='terminal')return text('command',4000,true) && (body.history===undefined || (Array.isArray(body.history) && body.history.length<=20 && body.history.every((h:any)=>h && typeof h.command==='string' && typeof h.output==='string')));
  if(kind==='explain')return text('command',4000,true) && text('output',16000);
  if(kind==='review')return text('moduleTitle',256,true) && text('explanation',8000,true) && text('terminalOutput',16000) && text('githubUrl',2048);
  if(kind==='quiz')return text('moduleTitle',256,true) && text('topic',1024,true);
  if(kind==='roadmap')return text('targetGoal',1024) && (body.completedModules===undefined || (Array.isArray(body.completedModules) && body.completedModules.length<=100 && body.completedModules.every((x:any)=>typeof x==='string' && x.length<=128)));
  return false;
}
