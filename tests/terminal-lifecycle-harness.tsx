// Prepared actual-terminal fixture, not a second app/controller.
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import Terminal from '../src/components/Terminal';import {LanguageProvider} from '../src/contexts/LanguageContext';
function Harness(){const[open,setOpen]=useState(true),[evidence,setEvidence]=useState<string[]>([]);return <LanguageProvider><main><button onClick={()=>setOpen(v=>!v)}>Toggle terminal</button>{open&&<div style={{height:520}}><Terminal onCommand={c=>setEvidence(v=>[...v,'command:'+c])} onOutput={o=>setEvidence(v=>[...v,'output:'+o])}/></div>}<pre data-testid="evidence">{JSON.stringify(evidence)}</pre></main></LanguageProvider>;}
createRoot(document.getElementById('root')!).render(<Harness/>);
