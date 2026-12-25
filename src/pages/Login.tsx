import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Terminal, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { apiFetch,TOKEN_KEY } from '../services/api';
import {createSignInAttempt,SignInCancelled,SignInRefused,safeSignInDestination} from '../services/signInAttempt';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touchedEmail, setTouchedEmail] = useState(false);
  const [touchedPassword, setTouchedPassword] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const mounted=useRef(true),attempt=useRef<ReturnType<typeof createSignInAttempt>|null>(null);
  attempt.current ??= createSignInAttempt(apiFetch,()=>localStorage.getItem(TOKEN_KEY),setIsLoading);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;attempt.current?.cancel();};},[]);

  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const { loginToken } = useAuth();
  const { showToast } = useToast();

  const isEmailValid = EMAIL_REGEX.test(email.trim());
  const isPasswordValid = password.length >= 6; // Login allows flexible length if account was registered earlier, but validates non-empty
  const isFormValid = isEmailValid && isPasswordValid;

  const redirectPath = safeSignInDestination((location.state as any)?.from);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(attempt.current?.isBusy())return;
    setTouchedEmail(true);
    setTouchedPassword(true);
    setError('');

    if (!isFormValid) {
      triggerShake();
      setError(t('auth.fill_fields'));
      return;
    }

    try {
      const signedIn=await attempt.current!.run('/api/auth/login',{ email: email.trim(), password },loginToken);
      if(!mounted.current)return;
      showToast(`Mirësevjen, ${signedIn.name}!`, {type:'success'});
      navigate(redirectPath,{replace:true});
    } catch(error) {
      if(error instanceof SignInCancelled || !mounted.current)return;
      triggerShake();setError(error instanceof SignInRefused?t(`auth.error.${error.status}`):error instanceof Error?error.message:'Sign-in could not be confirmed. Please try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-6 sm:py-8 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div
        className={`w-full max-w-md backdrop-blur-2xl bg-zinc-900/70 border border-white/10 rounded-3xl p-8 sm:p-10 relative z-10 shadow-2xl transition-all ${
          shake ? 'animate-[shake_0.4s_ease-in-out]' : ''
        }`}
      >
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-2xl flex items-center justify-center border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
            <Terminal className="w-8 h-8 text-emerald-400" />
          </div>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white tracking-tight mb-2">{t('nav.login')}</h2>
          <p className="text-zinc-400 text-sm font-light">{t('auth.login_subtitle')}</p>
        </div>

        {/* Accessible Error Container */}
        <div aria-live="polite" className="mb-6">
          {error && (
            <div className="p-4 bg-red-500/15 border border-red-500/30 text-red-300 rounded-2xl text-xs sm:text-sm font-medium flex items-center gap-3 shadow-lg">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Email Field */}
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-mono uppercase tracking-wider text-zinc-400 ml-1">
              {t('auth.email')}
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-zinc-500 group-focus-within:text-emerald-400 transition-colors" />
              </div>
              <input
                id="login-email"
                autoComplete="email"
                type="email"
                required
                value={email}
                onBlur={() => setTouchedEmail(true)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                className={`w-full bg-zinc-950/60 border rounded-2xl pl-11 pr-4 py-3.5 text-white text-sm focus:outline-none transition-all placeholder:text-zinc-600 shadow-inner ${
                  touchedEmail && !isEmailValid && email.length > 0
                    ? 'border-red-500/70 focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-red-950/10'
                    : 'border-white/10 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                }`}
                placeholder="you@domain.com"
              />
            </div>
            {touchedEmail && !isEmailValid && email.length > 0 && (
              <p className="text-[11px] text-red-400 ml-1 mt-1 font-mono">{t('auth.invalid_email')}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-mono uppercase tracking-wider text-zinc-400 ml-1">
              {t('auth.password')}
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-zinc-500 group-focus-within:text-emerald-400 transition-colors" />
              </div>
              <input
                id="login-password"
                autoComplete="current-password"
                type="password"
                required
                value={password}
                onBlur={() => setTouchedPassword(true)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                className={`w-full bg-zinc-950/60 border rounded-2xl pl-11 pr-4 py-3.5 text-white text-sm focus:outline-none transition-all placeholder:text-zinc-600 shadow-inner ${
                  touchedPassword && !isPasswordValid && password.length > 0
                    ? 'border-red-500/70 focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-red-950/10'
                    : 'border-white/10 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                }`}
                placeholder="••••••••"
              />
            </div>
            <p className="text-right"><Link to="/forgot-password" className="inline-block py-2 text-sm text-emerald-400 hover:text-emerald-300">{t('auth.forgot')}</Link></p>
          </div>

          {/* Submit Button */}
          <button
            id="login-submit-btn"
            type="submit"
            disabled={isLoading || !isFormValid}
            className={`group w-full py-4 font-bold rounded-2xl transition-all duration-300 mt-6 flex items-center justify-center gap-2 text-base shadow-xl min-h-[48px] ${
              isFormValid && !isLoading
                ? 'bg-white text-zinc-950 hover:bg-zinc-200 hover:scale-[1.02] shadow-[0_0_25px_rgba(255,255,255,0.2)] cursor-pointer'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-60 border border-white/5'
            }`}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                <span>{t('auth.wait')}</span>
              </div>
            ) : (
              <>
                <span>{t('nav.login')}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-zinc-400 text-sm">
            {t('auth.no_account')}{' '}
            <Link to="/register" className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors">
              {t('auth.create_one')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
