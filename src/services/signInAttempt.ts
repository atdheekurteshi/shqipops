import {validSessionUser,type SessionUser} from './authSession';
export class SignInCancelled extends Error{constructor(){super('Sign-in was cancelled.');this.name='SignInCancelled';}}
/** The server's reason, for the cases a person can act on. The status picks the text in the chosen language. */
export class SignInRefused extends Error{constructor(readonly status:401|409|429){super(`Sign-in was refused (${status}).`);this.name='SignInRefused';}}
export function safeSignInDestination(value:unknown){
 if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||/[\\\u0000-\u0020]/.test(value))return '/dashboard';
 try{const url=new URL(value,'https://local.invalid');if(url.origin!=='https://local.invalid'||['/login','/register'].includes(url.pathname))return '/dashboard';return url.pathname+url.search+url.hash;}catch{return '/dashboard';}
}
export function readSignInReceipt(data:any):{token:string;user:SessionUser}{
 if(data?.success!==true||typeof data.token!=='string'||!data.token||data.token.length>8192||/\s/.test(data.token)||!validSessionUser(data.user))throw Error('Sign-in response could not be verified. Please try again.');
 return{token:data.token,user:data.user};
}
export function createSignInAttempt(request:typeof fetch,sessionKey:()=>string|null,onBusy:(value:boolean)=>void=()=>{}){
 let active:AbortController|null=null;
 const cancel=()=>{const old=active;active=null;old?.abort();onBusy(false);};
 return {cancel,isBusy:()=>active!==null,
  async run(path:'/api/auth/login'|'/api/auth/register',payload:unknown,accept:(token:string,user:SessionUser)=>void){
   if(active)throw Error('Sign-in is already being processed.');
   const controller=new AbortController(),key=sessionKey();active=controller;onBusy(true);
   const check=()=>{if(active!==controller||controller.signal.aborted||sessionKey()!==key)throw new SignInCancelled();};
   try{
    const response=await request(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});check();
    if([401,409,429].includes(response.status))throw new SignInRefused(response.status as 401|409|429);
    if(!response.ok)throw Error('Sign-in could not be confirmed. Check your details and try again.');
    const data=await response.json();check();const receipt=readSignInReceipt(data);check();accept(receipt.token,receipt.user);return receipt.user;
   }catch(error){
    // A successful accept intentionally changes the session key; only check failures before acceptance.
    if(error instanceof SignInCancelled)throw error;
    check();if(error instanceof SignInRefused)throw error;
    throw Error('Sign-in could not be confirmed. Check your details and try again.');
   }finally{if(active===controller){active=null;onBusy(false);}}
  }
 };
}
