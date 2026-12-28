import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthCard, fieldClass, labelClass, primaryButtonClass } from '../components/AuthCard';
import { useLanguage } from '../contexts/LanguageContext';
import { OPERATOR } from '../data/operator';
import { apiFetch } from '../services/api';

export default function ForgotPassword() {
  const { lang, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const response = await apiFetch('/api/auth/forgot-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim(), language: lang }),
      });
      if (response.ok) setSent(true);
      else if (response.status === 503) setError(OPERATOR.email ? `${t('forgot.unavailable')} ${OPERATOR.email}` : t('forgot.unavailable_no_contact'));
      else if (response.status === 429) setError(t('auth.error.429'));
      else setError(t(response.status === 400 ? 'auth.invalid_email' : 'error.generic'));
    } catch {
      setError(t('error.generic'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title={t('forgot.title')} subtitle={t('forgot.subtitle')}>
      {sent ? <p role="status" className="text-emerald-300 text-sm leading-relaxed">{t('forgot.sent')}</p> : (
        <form onSubmit={submit} className="space-y-5">
          {error && <p role="alert" className="p-4 bg-red-500/15 border border-red-500/30 text-red-300 rounded-2xl text-sm">{error}</p>}
          <div>
            <label htmlFor="forgot-email" className={labelClass}>{t('auth.email')}</label>
            <input id="forgot-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} className={fieldClass} placeholder="you@domain.com" />
          </div>
          <button type="submit" disabled={busy || !email.trim()} className={primaryButtonClass}>{t('forgot.send')}</button>
        </form>
      )}
      <p className="mt-8 text-center text-sm"><Link to="/login" className="text-emerald-400 hover:text-emerald-300">{t('auth.back_to_login')}</Link></p>
    </AuthCard>
  );
}
