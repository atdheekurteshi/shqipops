import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MemoryRouter} from 'react-router-dom';
import {AuthProvider,ProtectedRoute,useAuth} from '../src/contexts/AuthContext';
import {apiFetch} from '../src/services/api';
function Controls(){const{user,loading,loginToken,logout,refreshUser}=useAuth();return <><p role="status">{loading?'Loading':user?String(user.id):'Signed out'}</p><button onClick={()=>loginToken('new-token',{id:'second',name:'Second',email:'second@example.test',role:'student'})}>Second fixture login</button><button onClick={()=>void logout()}>Sign out fixture</button><button onClick={()=>void refreshUser()}>Refresh fixture</button><button onClick={()=>void apiFetch('/api/probe').catch(()=>{})}>Probe fixture</button></>;}
function Workspace(){const[draft,setDraft]=useState('');return <input aria-label="Private workspace draft" value={draft} onChange={e=>setDraft(e.target.value)}/>;}
createRoot(document.getElementById('root')!).render(<MemoryRouter><AuthProvider><Controls/><ProtectedRoute><Workspace/></ProtectedRoute></AuthProvider></MemoryRouter>);
