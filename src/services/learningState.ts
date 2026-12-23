export async function readLearningState(moduleId:string,request:typeof fetch,signal?:AbortSignal,check:()=>void=()=>{}) {
 check();
 const [p,s]=await Promise.all([request('/api/progress',{signal}),request('/api/submissions',{signal})]);
 check();
 if(!p.ok || !s.ok)throw new Error('Saved learning could not be loaded. Please reload before saving.');
 const progress=await p.json();check();const submissions=await s.json();check();
 if(!Array.isArray(progress?.progress) || progress.progress.some((p:any)=>!p || typeof p.module_id!=='string' || ![0,1].includes(p.completed)) || new Set(progress.progress.map((p:any)=>p.module_id)).size!==progress.progress.length || !Array.isArray(submissions?.submissions) || submissions.submissions.some((s:any)=>!s || !Number.isSafeInteger(s.id) || s.id<1 || typeof s.module_id!=='string' || !['submitted','approved','rejected'].includes(s.status)) || new Set(submissions.submissions.map((s:any)=>s.id)).size!==submissions.submissions.length)throw new Error('Saved learning has an unreadable format. Please reload before saving.');
 const current=progress.progress.find((p:any)=>p.module_id===moduleId);
 const latest=submissions.submissions.filter((s:any)=>s.module_id===moduleId).sort((a:any,b:any)=>b.id-a.id)[0] ?? null;
 return {completed:current?.completed===1,submission:latest};
}
export async function writeLearning(path:string,body:unknown,request:typeof fetch,signal?:AbortSignal,check:()=>void=()=>{}) {
 check();const r=await request(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});check();
 if(!r.ok)throw new Error('Save was not confirmed. Your input is kept; reload saved learning before retrying.');
 const data=await r.json();check();if(data?.success!==true)throw new Error('Save was not confirmed. Reload saved learning before retrying.');return data;
}
