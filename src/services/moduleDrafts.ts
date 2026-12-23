export type ModuleDraft={githubUrl:string;explanation:string;terminalOutput:string;question:string;attempt:{payload:string;id:string}|null};
export const emptyModuleDraft=():ModuleDraft=>({githubUrl:'',explanation:'',terminalOutput:'',question:'',attempt:null});
export const hasModuleDraft=(d:ModuleDraft)=>!!(d.githubUrl||d.explanation||d.terminalOutput||d.question);
function valid(d:ModuleDraft){return d&&Object.keys(d).every(k=>['githubUrl','explanation','terminalOutput','question','attempt'].includes(k))&&typeof d.githubUrl==='string'&&d.githubUrl.length<=2048&&typeof d.explanation==='string'&&d.explanation.length<=16000&&typeof d.terminalOutput==='string'&&d.terminalOutput.length<=20000&&typeof d.question==='string'&&d.question.length<=4000&&(d.attempt===null||(Object.keys(d.attempt??{}).every(k=>['id','payload'].includes(k))&&typeof d.attempt?.id==='string'&&d.attempt.id.length<=200&&typeof d.attempt?.payload==='string'&&d.attempt.payload.length<=50000));}
// Deliberately volatile: no browser storage, token, network or cross-tab data.
export function createModuleDraftVault(knownModules:readonly string[]){
 let scope:string|null=null,generation=0;const entries=new Map<string,ModuleDraft>(),owners=new Map<string,symbol>();const known=new Set(knownModules);
 return {
  scope(next:string|null){if(next!==scope){scope=next;generation++;entries.clear();owners.clear();}},
  open(moduleId:string){const captured=generation,owner=Symbol(moduleId);if(!known.has(moduleId)||scope===null)return null;const scoped=()=>generation===captured&&scope!==null;const active=()=>scoped()&&owners.get(moduleId)===owner;
   return {
    isActive:()=>active(),
    activate:()=>{if(!scoped())return false;owners.set(moduleId,owner);return true;},
    release:()=>{if(active())owners.delete(moduleId);},
    read:()=>scoped()&&entries.has(moduleId)?structuredClone(entries.get(moduleId)!):null,
    write:(draft:ModuleDraft)=>{if(!active()||!valid(draft))return false;if(hasModuleDraft(draft))entries.set(moduleId,structuredClone(draft));else entries.delete(moduleId);return true;},
    clear:()=>{if(!active())return false;entries.delete(moduleId);return true;},
   };
  },
 };
}
