import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {MemoryRouter} from 'react-router-dom';import {LanguageProvider} from '../src/contexts/LanguageContext';import Dashboard from '../src/pages/Dashboard';
function Harness(){const[shown,setShown]=useState(true);return <MemoryRouter><LanguageProvider><button onClick={()=>setShown(v=>!v)}>Toggle fixture dashboard</button>{shown&&<Dashboard/>}</LanguageProvider></MemoryRouter>;}
createRoot(document.getElementById('root')!).render(<Harness/>);
