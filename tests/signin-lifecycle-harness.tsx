import React from 'react';
import {createRoot} from 'react-dom/client';
import {MemoryRouter,Routes,Route,useNavigate,useLocation} from 'react-router-dom';
import {AuthProvider,useAuth} from '../src/contexts/AuthContext';
import {LanguageProvider} from '../src/contexts/LanguageContext';
import {ToastProvider} from '../src/contexts/ToastContext';
import Login from '../src/pages/Login';import Register from '../src/pages/Register';
function Trace(){const{user}=useAuth(),navigate=useNavigate(),location=useLocation();return <><button onClick={()=>navigate('/home')}>Leave form fixture</button><p data-testid="route">{location.pathname}</p><p data-testid="identity">{user?String(user.id):'none'}</p></>;}
createRoot(document.getElementById('root')!).render(<LanguageProvider><AuthProvider><ToastProvider><MemoryRouter initialEntries={[{pathname:'/login',state:{from:'//foreign.example'}}]}><Trace/><Routes><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/dashboard" element={<h1>Fixture dashboard</h1>}/><Route path="/home" element={<h1>Fixture public page</h1>}/></Routes></MemoryRouter></ToastProvider></AuthProvider></LanguageProvider>);
