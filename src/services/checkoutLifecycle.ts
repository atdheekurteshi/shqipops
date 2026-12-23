import {readPaymentStatus} from './paymentStatus';
import {validSessionUser,type SessionUser} from './authSession';
export const CHECKOUT_FAILURE='Checkout could not be verified. No payment success is confirmed. Please try again later.';
export const PAYMENT_FAILURE='Payment or account status could not be verified. Check again later; access is not confirmed.';
export const PAYMENT_STOPPED='Stopped waiting. This does not cancel a checkout or payment already submitted. Check payment status before trying again.';
type Mode='checkout'|'verify';
export function createCheckoutLifecycle(request:typeof fetch,context:()=>string,events:{busy:(v:Mode|null)=>void;message:(v:string|null)=>void;verified:(u:SessionUser)=>void;redirect:(url:string)=>void;clear:()=>void}) {
 let owner:AbortController|null=null;
 async function run(mode:Mode,sessionId='') {
  if(owner)return false;
  const controller=new AbortController(),scope=context();owner=controller;
  const owns=()=>owner===controller&&!controller.signal.aborted;
  const current=()=>owns()&&context()===scope;
  const check=()=>{if(!current()||!scope)throw Error('Changed session');};
  events.busy(mode);events.message(null);events.clear();
  try {
   check();
   if(mode==='checkout'){
    const response=await request('/api/contribute',{method:'POST',signal:controller.signal});check();
    if(!response.ok)throw Error('Checkout unavailable');
    const data=await response.json();check();const url=new URL(data?.url);
    if(url.protocol!=='https:'||url.hostname!=='checkout.stripe.com'||url.username||url.password||url.port)throw Error('Invalid redirect');
    check();events.redirect(url.href);
   } else {
    const result=await readPaymentStatus(sessionId,request,controller.signal);check();
    if(!result.verified){events.message(result.status==='paid'?'Payment was received, but account access could not be confirmed. Please contact support.':'Payment is awaiting confirmation. Check again after the payment service confirms it.');return false;}
    const response=await request('/api/auth/me',{signal:controller.signal});check();
    if(!response.ok)throw Error('Account unavailable');
    const data=await response.json();check();
    const contributor=data?.user?.is_contributor;
    if(!validSessionUser(data?.user)||(contributor!==1&&contributor!==true))throw Error('Invalid account');
    events.verified(data.user);
   }
   return true;
  } catch {if(current())events.message(mode==='checkout'?CHECKOUT_FAILURE:PAYMENT_FAILURE);return false;}
  finally {if(owns()){owner=null;controller.abort();events.busy(null);}}
 }
 return {checkout:()=>run('checkout'),verify:(id:string)=>run('verify',id),
  cancel(notify=false){const old=owner;owner=null;old?.abort();if(notify){events.busy(null);events.clear();events.message(PAYMENT_STOPPED);}}
 };
}
