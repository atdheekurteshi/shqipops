import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MinusCircle, XCircle } from 'lucide-react';
import { apiFetch } from '../services/api';

type Health = { database: boolean; aiConfigured: boolean; stripe: boolean; contentAudit: boolean; environment: string };
type Row = { label: string; detail: string; state: 'ok' | 'off' | 'failed' };

// Shows only what the server checked just now. Setup that was never tested is described as such.
export default function Diagnostics() {
  const [health, setHealth] = useState<Health | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  const check = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      // The server answers 500 with the same report when a check fails.
      const data = await (await apiFetch('/api/health')).json();
      if (typeof data?.database !== 'boolean') throw Error('Unexpected answer');
      setHealth(data);
    } catch {
      setHealth(null);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void check(); }, [check]);

  const rows: Row[] = health ? [
    { label: 'Database', detail: health.database ? 'Answers queries' : 'Does not answer', state: health.database ? 'ok' : 'failed' },
    { label: 'Lesson content', detail: health.contentAudit ? 'English and Albanian texts match in number' : 'Texts are missing in one language', state: health.contentAudit ? 'ok' : 'failed' },
    { label: 'AI', detail: health.aiConfigured ? 'Key is set (not tested here)' : 'No key set, AI is off', state: health.aiConfigured ? 'ok' : 'off' },
    { label: 'Payments', detail: health.stripe ? 'Stripe key is set (not tested here)' : 'No Stripe key set, checkout is off', state: health.stripe ? 'ok' : 'off' },
  ] : [];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">System status</h1>
          <p className="text-zinc-400">{health ? `Environment: ${health.environment}` : 'Checks the running server.'}</p>
        </div>
        <button onClick={check} disabled={loading} className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />} Check again
        </button>
      </div>
      {failed && <p role="alert" className="p-4 border border-red-500/40 text-red-300 rounded-xl">The server did not answer. Check again, or look at the server log.</p>}
      <ul className="space-y-3">
        {rows.map(row => (
          <li key={row.label} className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-bold">{row.label}</p>
              <p className="text-sm text-zinc-400">{row.detail}</p>
            </div>
            {row.state === 'ok' ? <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" /> : row.state === 'off' ? <MinusCircle className="w-6 h-6 text-zinc-500 shrink-0" /> : <XCircle className="w-6 h-6 text-red-500 shrink-0" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
