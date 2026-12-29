import type { ReactNode } from 'react';
import { Terminal } from 'lucide-react';

export const fieldClass = 'w-full bg-zinc-950/60 border border-white/10 rounded-2xl px-4 py-3.5 text-white text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 placeholder:text-zinc-500';
export const labelClass = 'block text-xs font-mono uppercase tracking-wider text-zinc-400 ml-1 mb-1.5';
export const primaryButtonClass = 'w-full min-h-[48px] py-3.5 px-6 font-bold rounded-2xl bg-white text-zinc-950 hover:bg-zinc-200 transition-colors disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed';

export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-6 sm:py-8">
      <div className="w-full max-w-md backdrop-blur-2xl bg-zinc-900/70 border border-white/10 rounded-3xl p-5 sm:p-10 shadow-2xl">
        <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 sm:mb-6 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-2xl flex items-center justify-center border border-emerald-500/30">
          <Terminal className="w-8 h-8 text-emerald-400" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight mb-2 text-center">{title}</h1>
        <p className="text-zinc-400 text-sm text-center mb-8">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
