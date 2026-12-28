import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Terminal, Mail, Lock, User, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { apiFetch,TOKEN_KEY } from '../services/api';
import {createSignInAttempt,SignInCancelled,SignInRefused,safeSignInDestination} from '../services/signInAttempt';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const REQ_MIN_LENGTH = 8;
const REQ_UPPERCASE = /[A-Z]/;
const REQ_LOWERCASE = /[a-z]/;
const REQ_NUMBER = /[0-9]/;
const REQ_SPECIAL = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [touchedName, setTouchedName] = useState(false);
  const [touchedEmail, setTouchedEmail] = useState(false);
  const [touchedPassword, setTouchedPassword] = useState(false);

  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const mounted=useRef(true),attempt=useRef<ReturnType<typeof createSignInAttempt>|null>(null);
  attempt.current ??= createSignInAttempt(apiFetch,()=>localStorage.getItem(TOKEN_KEY),setIsLoading);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;attempt.current?.cancel();};},[]);

  const navigate = useNavigate();
  const { t } = useLanguage();
  const { loginToken } = useAuth();
  const { showToast } = useToast();

  const isNameValid = name.trim().length >= 2;
  const isEmailValid = EMAIL_REGEX.test(email.trim());

  const passLength = password.length >= REQ_MIN_LENGTH;
  const passUpper = REQ_UPPERCASE.test(password);
  const passLower = REQ_LOWERCASE.test(password);
  const passNum = REQ_NUMBER.test(password);
  const passSpec = REQ_SPECIAL.test(password);

  const isPasswordValid = passLength && passUpper && passLower && passNum && passSpec;
  const isFormValid = isNameValid && isEmailValid && isPasswordValid;

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(attempt.current?.isBusy())return;
    setTouchedName(true);
    setTouchedEmail(true);
    setTouchedPassword(true);
    setError('');

    if (!isFormValid) {
      triggerShake();
      setError(t('auth.fill_fields'));
      return;
    }

    try {
      const signedIn=await attempt.current!.run('/api/auth/register',{ name: name.trim(), email: email.trim(), password },loginToken);
      if(!mounted.current)return;
      showToast(`Mirësevjen, ${signedIn.name}!`, {type:'success'});
      navigate('/dashboard',{replace:true});
    } catch(error) {
      if(error instanceof SignInCancelled || !mounted.current)return;
      triggerShake();setError(error instanceof SignInRefused?t(`auth.error.${error.status}`):error instanceof Error?error.message:'Sign-in could not be confirmed. Please try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-6 sm:py-8 relative overflow-hidden">
      {/* Glow effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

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
          <h2 className="text-3xl font-bold text-white tracking-tight mb-2">{t('auth.register_title')}</h2>
          <p className="text-zinc-400 text-sm font-light">{t('auth.register_subtitle')}</p>
        </div>

        {/* ARIA Live Error Box */}
        <div aria-live="polite" className="mb-6">
          {error && (
            <div className="p-4 bg-red-500/15 border border-red-500/30 text-red-300 rounded-2xl text-xs sm:text-sm font-medium flex items-center gap-3 shadow-lg">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Full Name */}
          <div className="space-y-1">
            <label htmlFor="reg-name" className="block text-xs font-mono uppercase tracking-wider text-zinc-400 ml-1">
              {t('auth.name')}
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-zinc-500 group-focus-within:text-emerald-400 transition-colors" />
              </div>
              <input
                id="reg-name"
                autoComplete="name"
                type="text"
                required
                value={name}
                onBlur={() => setTouchedName(true)}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                className={`w-full bg-zinc-950/60 border rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none transition-all placeholder:text-zinc-600 ${
                  touchedName && !isNameValid
                    ? 'border-red-500/70 focus:border-red-500 bg-red-950/10'
                    : 'border-white/10 focus:border-emerald-500'
                }`}
                placeholder="Atdhe Kurteshi"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label htmlFor="reg-email" className="block text-xs font-mono uppercase tracking-wider text-zinc-400 ml-1">
              {t('auth.email')}
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-zinc-500 group-focus-within:text-emerald-400 transition-colors" />
              </div>
              <input
                id="reg-email"
                autoComplete="email"
                type="email"
                required
                value={email}
                onBlur={() => setTouchedEmail(true)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                className={`w-full bg-zinc-950/60 border rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none transition-all placeholder:text-zinc-600 ${
                  touchedEmail && !isEmailValid && email.length > 0
                    ? 'border-red-500/70 focus:border-red-500 bg-red-950/10'
                    : 'border-white/10 focus:border-emerald-500'
                }`}
                placeholder="you@domain.com"
              />
            </div>
            {touchedEmail && !isEmailValid && email.length > 0 && (
              <p className="text-[11px] text-red-400 ml-1 font-mono">{t('auth.invalid_email')}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label htmlFor="reg-password" className="block text-xs font-mono uppercase tracking-wider text-zinc-400 ml-1">
              {t('auth.password')}
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-zinc-500 group-focus-within:text-emerald-400 transition-colors" />
              </div>
              <input
                id="reg-password"
                autoComplete="new-password"
                type="password"
                required
                value={password}
                onBlur={() => setTouchedPassword(true)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                className={`w-full bg-zinc-950/60 border rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none transition-all placeholder:text-zinc-600 ${
                  touchedPassword && !isPasswordValid && password.length > 0
                    ? 'border-red-500/70 focus:border-red-500 bg-red-950/10'
                    : 'border-white/10 focus:border-emerald-500'
                }`}
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Password Requirements Checklist */}
          {password.length > 0 && (
            <div className="p-3 bg-zinc-950/60 rounded-xl border border-white/5 space-y-1.5 text-xs text-zinc-400 font-mono">
              <p className="text-[10px] uppercase text-zinc-500 tracking-wider mb-1">{t('auth.rules')}</p>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                <div className={`flex items-center gap-1.5 ${passLength ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  <Check className={`w-3.5 h-3.5 ${passLength ? 'text-emerald-400' : 'opacity-20'}`} />
                  <span>{t('auth.rule.length')}</span>
                </div>
                <div className={`flex items-center gap-1.5 ${passUpper ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  <Check className={`w-3.5 h-3.5 ${passUpper ? 'text-emerald-400' : 'opacity-20'}`} />
                  <span>{t('auth.rule.upper')}</span>
                </div>
                <div className={`flex items-center gap-1.5 ${passLower ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  <Check className={`w-3.5 h-3.5 ${passLower ? 'text-emerald-400' : 'opacity-20'}`} />
                  <span>{t('auth.rule.lower')}</span>
                </div>
                <div className={`flex items-center gap-1.5 ${passNum ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  <Check className={`w-3.5 h-3.5 ${passNum ? 'text-emerald-400' : 'opacity-20'}`} />
                  <span>{t('auth.rule.number')}</span>
                </div>
                <div className={`flex items-center gap-1.5 col-span-2 ${passSpec ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  <Check className={`w-3.5 h-3.5 ${passSpec ? 'text-emerald-400' : 'opacity-20'}`} />
                  <span>{t('auth.rule.special')}</span>
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-zinc-400 leading-relaxed">
            {t('auth.consent')} <Link to="/terms" className="text-emerald-400 underline">{t('footer.terms')}</Link>. {t('auth.consent_privacy')} <Link to="/privacy" className="text-emerald-400 underline">{t('footer.privacy')}</Link>.
          </p>

          {/* Submit Button */}
          <button
            id="reg-submit-btn"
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
                <span>{t('auth.creating')}</span>
              </div>
            ) : (
              <>
                <span>{t('nav.start')}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-zinc-400 text-sm">
            {t('auth.have_account')}{' '}
            <Link to="/login" className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors">
              {t('nav.login')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
