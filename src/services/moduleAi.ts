export type QuizQuestion = {question:string; options:string[]; correctAnswer:number; explanation:string};
export type Review = {score:number; status:'approved'|'needs_revision'; feedback:string};
export function terminalReceipt(data:any):string {
 if(typeof data?.output!=='string'||data.output.length>16000)throw Error('Invalid terminal receipt');
 return data.output;
}
export function commandExplanationReceipt(data:any):string {
 if(typeof data?.explanation!=='string'||!data.explanation.trim()||data.explanation.length>16000)throw Error('Invalid explanation receipt');
 return data.explanation;
}
const text = (v:unknown,max:number):v is string => typeof v==='string' && !!v.trim() && v.length<=max;
export function quizReceipt(data:any):QuizQuestion[] {
  if(!Array.isArray(data?.quiz) || data.quiz.length!==3 || data.quiz.some((q:any)=>!q || !text(q.question,4000) || !Array.isArray(q.options) || q.options.length!==4 || q.options.some((o:any)=>!text(o,2000)) || !Number.isInteger(q.correctAnswer) || q.correctAnswer<0 || q.correctAnswer>3 || !text(q.explanation,8000)))throw Error('Invalid quiz receipt');
  return data.quiz.map((q:any)=>({question:q.question,options:[...q.options],correctAnswer:q.correctAnswer,explanation:q.explanation}));
}
export function reviewReceipt(data:any):Review {
  const r=data?.review;
  if(!r || typeof r.score!=='number' || !Number.isFinite(r.score) || r.score<0 || r.score>100 || !['approved','needs_revision'].includes(r.status) || !text(r.feedback,16000))throw Error('Invalid review receipt');
  return {score:r.score,status:r.status,feedback:r.feedback};
}
// A slot belongs to one optional tool. No retries or provider fallback. Context
// is checked independently of effect cleanup, including during JSON decoding.
export function createModuleAiSlot<T>(request:typeof fetch,context:()=>string,decode:(data:unknown)=>T,events:{busy:(v:boolean)=>void;error:(v:string|null)=>void;result:(v:T)=>void},failure:string) {
  let owner:AbortController|null=null;
  return {
    async run(path:string,body:unknown) {
      if(owner)return false;
      const controller=new AbortController(),scope=context();owner=controller;
      const owns=()=>owner===controller&&!controller.signal.aborted;
      const current=()=>owns()&&scope===context();
      const check=()=>{if(!current())throw Error('Cancelled or changed input');};
      events.busy(true);events.error(null);
      try {
        const response=await request(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal});check();
        if(!response.ok)throw Error('Tool request failed');
        const data=await response.json();check();const result=decode(data);check();events.result(result);return true;
      }catch{if(current())events.error(failure);return false;}
      finally{if(owns()){owner=null;controller.abort();events.busy(false);}}
    },
    cancel(){const old=owner;owner=null;old?.abort();},
  };
}
