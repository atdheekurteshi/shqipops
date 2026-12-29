import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { apiFetch,TOKEN_KEY,SESSION_INVALIDATED } from '../services/api';
import {createAuthSession,type SessionUser} from '../services/authSession';
import {createModuleDraftVault} from '../services/moduleDrafts';
import {ModuleDraftContext} from './ModuleDraftContext';
import {CURRICULUM} from '../constants';

type User=SessionUser;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  sessionUnavailable: boolean;
  loginToken: (token: string, userData: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionUnavailable, setSessionUnavailable] = useState(false);

  const drafts=useRef<ReturnType<typeof createModuleDraftVault>|null>(null);
  drafts.current ??= createModuleDraftVault(CURRICULUM.map(m=>m.id));
  const session=useRef<ReturnType<typeof createAuthSession>|null>(null);
  session.current ??= createAuthSession(localStorage, apiFetch, (next, busy, unavailable = false) => {
    drafts.current!.scope(next ? String(next.id) + ':' + next.role : null);
    setUser(next);
    setLoading(busy);
    setSessionUnavailable(unavailable);
  });
  const refreshUser=useCallback(()=>session.current!.refresh(),[]);
  useEffect(()=>{
    void refreshUser();
    const invalidated=()=>void refreshUser();
    const changed=(event:StorageEvent)=>{if(event.key===TOKEN_KEY||event.key===null)void refreshUser();};
    window.addEventListener(SESSION_INVALIDATED,invalidated);window.addEventListener('storage',changed);
    return()=>{session.current?.invalidate();window.removeEventListener(SESSION_INVALIDATED,invalidated);window.removeEventListener('storage',changed);};
  },[refreshUser]);
  const loginToken=(token:string,userData:User)=>session.current!.login(token,userData);
  const logout=()=>session.current!.logout();

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        sessionUnavailable,
        loginToken,
        logout,
        refreshUser,
      }}
    >
      <ModuleDraftContext.Provider value={drafts.current}>{children}</ModuleDraftContext.Provider>
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface ProtectedRouteProps {
  children: React.ReactElement;
  adminOnly?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, adminOnly = false }) => {
  const { user, loading, isAuthenticated, sessionUnavailable, refreshUser } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center" aria-live="polite">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center animate-pulse mb-4 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-zinc-400 text-sm font-mono tracking-wider">{document.documentElement.lang === 'sq' ? 'Po hapet llogaria…' : 'Opening your account…'}</p>
      </div>
    );
  }

  if (sessionUnavailable) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8 text-center">
        <p role="alert">Your session could not be verified. Retry to reopen this page.</p>
        <button type="button" onClick={() => void refreshUser()} className="min-h-[44px] px-4 underline">
          Retry session verification
        </button>
      </div>
    );
  }

  // Zero-Trust Guard: Completely unmount internal tree if invalid session
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && user.role !== 'admin' && user.role !== 'instructor') {
    return <Navigate to="/dashboard" replace />;
  }

  return <React.Fragment key={String(user.id)+":"+user.role}>{children}</React.Fragment>;
};
