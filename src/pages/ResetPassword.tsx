import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthCard, fieldClass, labelClass, primaryButtonClass } from '../components/AuthCard';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { apiFetch } from '../services/api';

export default function ResetPassword() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  // The token travels after the #, which browsers never send to a server or in a referrer.
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(token ? '' : t('reset.invalid'));
  useEffect(() => { window.history.replaceState(window.history.state, '', window.location.pathname); }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (password.length < 8) return setError(t('reset.too_short'));
    if (password !== repeat) return setError(t('reset.mismatch'));
    setBusy(true);
    setError('');
    try {
      const response = await apiFetch('/api/auth/reset-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password }),
      });
      if (response.ok) {
        // The reset ended every session of that account, possibly the one open here.
        if (user) await logout();
        setDone(true);
      } else setError(t(response.status === 400 ? 'reset.invalid' : response.status === 429 ? 'auth.error.429' : 'error.generic'));
    } catch {
      setError(t('error.generic'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title={t('reset.title')} subtitle={t('reset.subtitle')}>
      {done ? <p role="status" className="text-emerald-300 text-sm leading-relaxed">{t('reset.done')}</p> : <>
        {error && <p role="alert" className="mb-5 p-4 bg-red-500/15 border border-red-500/30 text-red-300 rounded-2xl text-sm">{error}</p>}
        {token && <form onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="reset-password" className={labelClass}>{t('reset.new_password')}</label>
            <input id="reset-password" type="password" autoComplete="new-password" required maxLength={128} value={password} onChange={e => setPassword(e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="reset-repeat" className={labelClass}>{t('reset.repeat_password')}</label>
            <input id="reset-repeat" type="password" autoComplete="new-password" required maxLength={128} value={repeat} onChange={e => setRepeat(e.target.value)} className={fieldClass} />
          </div>
          <button type="submit" disabled={busy || !password || !repeat} className={primaryButtonClass}>{t('reset.save')}</button>
        </form>}
      </>}
      <p className="mt-8 text-center text-sm">
        {done ? <Link to="/login" className="text-emerald-400 hover:text-emerald-300">{t('nav.login')}</Link>
          : <Link to="/forgot-password" className="text-emerald-400 hover:text-emerald-300">{t('reset.request_new')}</Link>}
      </p>
    </AuthCard>
  );
}
