export type AiUsage={day:string;enabled:boolean;limit:number;used:number;remaining:number};
export function usageReceipt(data:any):AiUsage {
 if(!data||typeof data.enabled!=='boolean'||typeof data.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(data.day)||!Number.isFinite(Date.parse(data.day))||new Date(data.day).toISOString().slice(0,10)!==data.day||![data.limit,data.used,data.remaining].every(v=>Number.isSafeInteger(v)&&v>=0)||data.limit>100000||data.remaining!==Math.max(0,data.limit-data.used))throw Error('Invalid usage');
 return {day:data.day,enabled:data.enabled,limit:data.limit,used:data.used,remaining:data.remaining};
}
export function roadmapReceipt(data:any):string {
 if(typeof data?.roadmap!=='string'||!data.roadmap.trim()||data.roadmap.length>32000)throw Error('Invalid roadmap');
 return data.roadmap;
}
// Independent slots for optional reads and explicit generation; never auto-retry.
export function createDashboardOptional<T>(request:typeof fetch,context:()=>string,decode:(data:any)=>T,events:{busy:(v:boolean)=>void;error:(v:string|null)=>void;result:(v:T)=>void},failure:string){
 let owner:AbortController|null=null;
 return {
  async run(path:string,body?:unknown){
   if(owner)return false;
   const controller=new AbortController(),scope=context();owner=controller;
   const owns=()=>owner===controller&&!controller.signal.aborted;
   const current=()=>owns()&&scope===context();
   events.busy(true);events.error(null);
   try{
    const response=await request(path,{signal:controller.signal,...(body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
    if(!current())return false;if(!response.ok)throw Error('Unavailable');
    const data=await response.json();if(!current())return false;
    const result=decode(data);if(!current())return false;events.result(result);return true;
   }catch{if(current())events.error(failure);return false;}
   finally{if(owns()){owner=null;controller.abort();events.busy(false);}}
  },
  cancel(){const old=owner;owner=null;old?.abort();}
 };
}
