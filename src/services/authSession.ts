import {TOKEN_KEY} from './api';
export interface SessionUser{id:string|number;name:string;email:string;role:'student'|'instructor'|'admin';is_contributor?:boolean;current_streak?:number;}
export function validSessionUser(v:any):v is SessionUser{return !!v&&(typeof v.id==='string'&&!!v.id.trim()||Number.isSafeInteger(v.id))&&typeof v.name==='string'&&typeof v.email==='string'&&['student','instructor','admin'].includes(v.role);}
export function createAuthSession(storage:Pick<Storage,'getItem'|'setItem'|'removeItem'>,request:typeof fetch,publish:(user:SessionUser|null,loading:boolean)=>void){
 let epoch=0,confirmedToken:string|null=null;
 return {
  invalidate(){epoch++;},
  login(token:string,user:SessionUser){if(typeof token!=='string'||!token||!validSessionUser(user))throw Error('Sign-in response could not be verified.');epoch++;storage.setItem(TOKEN_KEY,token);confirmedToken=token;publish(user,false);},
  async refresh(){
   const mine=++epoch,token=storage.getItem(TOKEN_KEY);
   if(!token){confirmedToken=null;publish(null,false);return;}
   if(confirmedToken!==token)publish(null,true);
   const current=()=>mine===epoch&&storage.getItem(TOKEN_KEY)===token;
   try{
    const response=await request('/api/auth/me');
    if(!current())return;
    if(!response.ok){storage.removeItem(TOKEN_KEY);confirmedToken=null;publish(null,false);return;}
    const data=await response.json();if(!current())return;
    if(!validSessionUser(data?.user))throw Error('Invalid session');confirmedToken=token;publish(data.user,false);
   }catch{if(current())publish(null,false);}
  },
  async logout(){
   // Dispatch with the captured old credentials before clearing local state.
   epoch++;let pending:Promise<Response>;try{pending=request('/api/auth/logout',{method:'POST'});}catch{pending=Promise.resolve(new Response(null,{status:503}));}
   storage.removeItem(TOKEN_KEY);confirmedToken=null;publish(null,false);
   try{await pending;}catch{/* Local session remains closed; no retry or late cleanup. */}
  }
 };
}
