import {TOKEN_KEY} from './api';
export interface SessionUser{id:string|number;name:string;email:string;role:'student'|'instructor'|'admin';is_contributor?:boolean;current_streak?:number;}
export function validSessionUser(v:any):v is SessionUser{return !!v&&(typeof v.id==='string'&&!!v.id.trim()||Number.isSafeInteger(v.id))&&typeof v.name==='string'&&typeof v.email==='string'&&['student','instructor','admin'].includes(v.role);}
export function createAuthSession(storage:Pick<Storage,'getItem'|'setItem'|'removeItem'>,request:typeof fetch,publish:(user:SessionUser|null,loading:boolean,unavailable?:boolean)=>void,verificationTimeoutMs=15000){
 let epoch=0,confirmedToken:string|null=null;
 return {
  invalidate(){epoch++;},
  login(token:string,user:SessionUser){if(typeof token!=='string'||!token||!validSessionUser(user))throw Error('Sign-in response could not be verified.');epoch++;storage.setItem(TOKEN_KEY,token);confirmedToken=token;publish(user,false);},
  async refresh(){
   const mine = ++epoch;
   const controller = new AbortController();
   let timer: ReturnType<typeof setTimeout> | undefined;
   try {
    const token = storage.getItem(TOKEN_KEY);
    if(!token){confirmedToken=null;publish(null,false);return;}
    if(confirmedToken!==token)publish(null,true);
    const current=()=>mine===epoch&&storage.getItem(TOKEN_KEY)===token;
    const timedOut = new Promise<never>((_, reject) => {
     timer = setTimeout(() => {
      reject(Error('Session verification timed out'));
      controller.abort();
     }, verificationTimeoutMs);
    });
    const response = await Promise.race([
     request('/api/auth/me', {signal:controller.signal}),
     timedOut,
    ]);
    if(!current())return;
    if (response.status === 401) {
     storage.removeItem(TOKEN_KEY);
     confirmedToken = null;
     publish(null,false);
     return;
    }
    if (!response.ok) throw Error('Session verification unavailable');
    const data=await Promise.race([response.json(),timedOut]);if(!current())return;
    if(!validSessionUser(data?.user))throw Error('Invalid session');confirmedToken=token;publish(data.user,false);
   } catch {
    if (mine === epoch) {
     confirmedToken = null;
     publish(null,false,true);
    }
   } finally {
    clearTimeout(timer);
    controller.abort();
   }
  },
  async logout(){
   // Dispatch with the old credentials, but let navigation follow local closure.
   epoch++;
   try{void request('/api/auth/logout',{method:'POST'}).catch(()=>{});}catch{/* A transport failure does not block local logout. */}
   storage.removeItem(TOKEN_KEY);confirmedToken=null;publish(null,false);
  }
 };
}
