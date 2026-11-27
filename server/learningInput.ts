import {CURRICULUM} from '../src/constants';
const modules=new Set(CURRICULUM.map(m=>m.id));
export const validModule=(v:unknown):v is string => typeof v==='string' && modules.has(v);
const text=(v:unknown,max:number,required=false)=>v===undefined?!required:typeof v==='string' && v.length<=max && (!required || !!v.trim());
export function validSubmission(v:any) {
 if(!v || !validModule(v.module_id) || !text(v.explanation,10000,true) || !text(v.terminal_output,20000) || !text(v.github_url,2048,true) || !text(v.screenshot_url,2048))return false;
 try {const url=new URL(v.github_url);if(url.protocol!=='https:' || url.hostname!=='github.com' || url.username || url.password || url.port || !/^\/[^/]+\/[^/]+/.test(url.pathname))return false;}catch{return false;}
 return v.request_id===undefined || (typeof v.request_id==='string' && /^[a-zA-Z0-9_-]{8,100}$/.test(v.request_id));
}
