import {validSessionUser, type SessionUser} from './authSession';
export type DashboardSnapshot={user:SessionUser;progress:Record<string,boolean>;leaderboard:{name:string;completed_count:number}[]|null;warning:string|null};
export const DASHBOARD_ERROR='Saved dashboard data could not be verified. Previous confirmed progress is kept. Reload dashboard data to try again.';
export async function readDashboard(request:typeof fetch,moduleIds:string[],signal:AbortSignal,check:()=>void):Promise<DashboardSnapshot>{
 check();const me=await request('/api/auth/me',{signal});check();if(!me.ok)throw Error(DASHBOARD_ERROR);const identity=await me.json();check();if(!validSessionUser(identity?.user))throw Error(DASHBOARD_ERROR);
 const [progressResponse,ranking]=await Promise.all([request('/api/progress',{signal}),request('/api/leaderboard',{signal}).then(async r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>null)]);check();if(!progressResponse.ok)throw Error(DASHBOARD_ERROR);
 const data=await progressResponse.json();check();const ids=new Set(moduleIds),seen=new Set<string>(),progress:Record<string,boolean>={};
 if(!Array.isArray(data?.progress)||data.progress.length>ids.size)throw Error(DASHBOARD_ERROR);
 for(const p of data.progress){if(!p||typeof p.module_id!=='string'||!ids.has(p.module_id)||seen.has(p.module_id)||![0,1,false,true].includes(p.completed))throw Error(DASHBOARD_ERROR);seen.add(p.module_id);progress[p.module_id]=p.completed===1||p.completed===true;}
 const rows=ranking?.leaderboard;const valid=Array.isArray(rows)&&rows.length<=100&&rows.every(r=>r&&typeof r.name==='string'&&r.name.length<=500&&Number.isSafeInteger(r.completed_count)&&r.completed_count>=0);
 return {user:identity.user,progress,leaderboard:valid?rows:null,warning:valid?null:'Leaderboard is unavailable. Confirmed learning progress is still shown.'};
}
export function createDashboardLoader(request:typeof fetch,ids:string[],publish:(s:DashboardSnapshot)=>void,fail:(message:string)=>void,busy:(v:boolean)=>void){let owner:AbortController|null=null;return{
 cancel(){const old=owner;owner=null;old?.abort();},
 async load(){if(owner)return false;const controller=new AbortController();owner=controller;busy(true);const check=()=>{if(owner!==controller||controller.signal.aborted)throw Error('Dashboard load no longer current.');};
 try{const s=await readDashboard(request,ids,controller.signal,check);check();publish(s);return true;}catch{if(owner===controller)fail(DASHBOARD_ERROR);return false;}finally{if(owner===controller){owner=null;controller.abort();busy(false);}}}
};}
