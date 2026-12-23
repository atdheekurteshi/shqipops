export const TOKEN_KEY='shqipops_token';
export const SESSION_INVALIDATED='shqipops-session-invalidated';
type TokenStorage=Pick<Storage,'getItem'|'removeItem'>;
/** Only responses authenticated by the still-current token may invalidate it. */
export function createApiFetch(storage:TokenStorage,transport:typeof fetch,origin:string,onInvalidated:()=>void=()=>{}){
 return async(input:RequestInfo|URL,init?:RequestInit):Promise<Response>=>{
  const token=storage.getItem(TOKEN_KEY),raw=typeof input==='string'?input:input instanceof URL?input.href:input.url;
  const url=new URL(raw,origin),local=url.origin===origin&&url.pathname.startsWith('/api/');
  const headers=new Headers(init?.headers??(input instanceof Request?input.headers:undefined));
  if(local&&token&&!headers.has('Authorization'))headers.set('Authorization',`Bearer ${token}`);
  const ownsToken=local&&token&&headers.get('Authorization')===`Bearer ${token}`;
  const response=await transport(input,{...init,headers});
  if(ownsToken&&storage.getItem(TOKEN_KEY)===token&&response.status===401&& !['/api/auth/login','/api/auth/register'].includes(url.pathname)){
   storage.removeItem(TOKEN_KEY);onInvalidated();
  }
  // Login/registration token persistence belongs to AuthProvider.loginToken.
  if(!response.ok&&local&&(url.pathname==='/api/chat'||url.pathname==='/api/terminal'||url.pathname.startsWith('/api/ai/'))){
   const data=await response.clone().json().catch(()=>({}));throw Error(typeof data.error==='string'?data.error:'AI request could not be completed.');
  }
  return response;
 };
}
export const apiFetch:typeof fetch=(input,init)=>createApiFetch(localStorage,fetch,window.location.origin,()=>window.dispatchEvent(new Event(SESSION_INVALIDATED)))(input,init);
