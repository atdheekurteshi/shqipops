import React,{StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Link,MemoryRouter,Routes,Route} from 'react-router-dom';
import {LanguageProvider} from '../src/contexts/LanguageContext';
import ModuleView from '../src/pages/ModuleView';
import {ModuleDraftContext} from '../src/contexts/ModuleDraftContext';
import {createModuleDraftVault} from '../src/services/moduleDrafts';
const drafts=createModuleDraftVault(['mod-1','mod-2']);drafts.scope('fixture:student');
function Harness(){return <StrictMode><MemoryRouter initialEntries={['/module/mod-1']}><LanguageProvider><ModuleDraftContext.Provider value={drafts}><nav aria-label="Fixture modules"><Link to="/module/mod-1">Fixture module one</Link><Link to="/module/mod-2">Fixture module two</Link><Link to="/away">Leave fixture module</Link></nav><Routes><Route path="/module/:id" element={<ModuleView/>}/><Route path="/away" element={<p>Fixture away</p>}/></Routes></ModuleDraftContext.Provider></LanguageProvider></MemoryRouter></StrictMode>;}
createRoot(document.getElementById('root')!).render(<Harness/>);
