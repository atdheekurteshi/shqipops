import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Trash2 } from 'lucide-react';
import { fieldClass, labelClass } from '../components/AuthCard';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { apiFetch } from '../services/api';

export default function Account() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const download = async () => {
    setExporting(true);
    setExportError('');
    try {
      const response = await apiFetch('/api/account/export');
      if (!response.ok) throw Error();
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = 'shqipops-data.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setExportError(t('error.generic'));
    } finally {
      setExporting(false);
    }
  };

  const remove = async (event: FormEvent) => {
    event.preventDefault();
    if (deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const response = await apiFetch('/api/account/delete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }),
      });
      if (response.ok) {
        await logout();
        showToast(t('account.deleted'), { type: 'success' });
        navigate('/', { replace: true });
        return;
      }
      setDeleteError(t(response.status === 403 ? 'account.wrong_password' : response.status === 409 ? 'account.last_admin' : response.status === 429 ? 'auth.error.429' : 'error.generic'));
    } catch {
      setDeleteError(t('error.generic'));
    }
    setDeleting(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 sm:py-12 space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">{t('account.title')}</h1>
        <p className="text-zinc-400 break-words">{user?.name} · {user?.email}</p>
      </div>
      <section className="glass-panel rounded-3xl p-5 sm:p-8">
        <h2 className="text-xl font-bold mb-2">{t('account.export_title')}</h2>
        <p className="text-zinc-400 text-sm mb-5">{t('account.export_text')}</p>
        {exportError && <p role="alert" className="mb-4 text-red-300 text-sm">{exportError}</p>}
        <button type="button" onClick={download} disabled={exporting} className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-bold inline-flex items-center gap-2 hover:bg-zinc-200 disabled:opacity-50">
          <Download className="w-4 h-4" /> {t('account.export_button')}
        </button>
      </section>
      <section className="glass-panel rounded-3xl p-5 sm:p-8">
        <h2 className="text-xl font-bold mb-2">{t('account.delete_title')}</h2>
        <p className="text-zinc-400 text-sm mb-5">{t('account.delete_text')} <Link to="/privacy" className="text-emerald-400 underline">{t('footer.privacy')}</Link></p>
        <form onSubmit={remove}>
          <label htmlFor="delete-password" className={labelClass}>{t('account.confirm_password')}</label>
          <input id="delete-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className={fieldClass} />
          {deleteError && <p role="alert" className="mt-3 text-red-300 text-sm">{deleteError}</p>}
          <button type="submit" disabled={deleting || !password} className="mt-4 min-h-[44px] px-5 py-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 font-bold inline-flex items-center gap-2 hover:bg-red-500/25 disabled:opacity-50">
            <Trash2 className="w-4 h-4" /> {t('account.delete_button')}
          </button>
        </form>
      </section>
    </div>
  );
}
