// Prepared actual-terminal fixture, not a second app/controller.
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import Terminal from '../src/components/Terminal';import {LanguageProvider} from '../src/contexts/LanguageContext';
// This page has no app styles, so the terminal can outgrow its box. The evidence stays above it, where nothing can cover the dialog.
function Harness(){const[open,setOpen]=useState(true),[evidence,setEvidence]=useState<string[]>([]);return <LanguageProvider><main><button onClick={()=>setOpen(v=>!v)}>Toggle terminal</button><pre data-testid="evidence">{JSON.stringify(evidence)}</pre>{open&&<div style={{height:520}}><Terminal onCommand={c=>setEvidence(v=>[...v,'command:'+c])} onOutput={o=>setEvidence(v=>[...v,'output:'+o])}/></div>}</main></LanguageProvider>;}
createRoot(document.getElementById('root')!).render(<Harness/>);
