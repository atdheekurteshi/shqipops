import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { CURRICULUM } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { weekLabel } from '../services/weekLabel';
import { KosovoDevOpsAvatar } from '../components/KosovoDevOpsAvatar';

// The commands and output of the first Linux lab (module 2, lesson 1).
const FIRST_LAB = [
  ['whoami', 'student'],
  ['uname -sr', 'Linux 6.8.0-60-generic'],
  ['cat /etc/os-release', 'PRETTY_NAME="Ubuntu 24.04.2 LTS"'],
];

export default function Home() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const startPath = user ? '/dashboard' : '/register';
  const startLabel = user ? t('home.hero.open_dashboard') : t('home.hero.start');

  return (
    <div className="mx-auto w-full max-w-5xl px-4">
      <section className="grid items-center gap-8 pt-6 pb-12 sm:gap-10 sm:pt-12 sm:pb-20 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">{t('home.hero.title')}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300 sm:mt-5 sm:text-lg">{t('home.hero.subtitle')}</p>
          <div className="mt-6 flex flex-col gap-2 sm:mt-8 sm:flex-row sm:items-center sm:gap-6">
            <Link to={startPath} className="flex min-h-12 items-center justify-center rounded-lg bg-emerald-500 px-6 font-semibold text-zinc-950 transition-colors hover:bg-emerald-400">
              {startLabel}
            </Link>
            <a href="#curriculum" className="flex min-h-12 items-center justify-center text-zinc-300 underline decoration-zinc-600 underline-offset-4 hover:text-white">
              {t('home.hero.curriculum')}
            </a>
          </div>
        </div>

        <figure className="min-w-0">
          <pre className="overflow-x-auto rounded-lg border border-white/10 bg-zinc-900 p-4 font-mono text-[13px] leading-6 sm:p-5">
            {FIRST_LAB.map(([command, output]) => (
              <span key={command} className="block">
                <span className="text-emerald-400">$ </span><span className="text-white">{command}</span>
                {'\n'}<span className="text-zinc-400">{output}</span>
              </span>
            ))}
          </pre>
          <figcaption className="mt-2 text-sm text-zinc-400">{t('home.hero.example')}</figcaption>
        </figure>
      </section>

      <section id="curriculum" className="scroll-mt-20 border-t border-white/10 py-10 sm:py-16">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('home.roadmap.title')}</h2>
        <p className="mt-2 text-zinc-400">{t('home.roadmap.subtitle')}</p>

        {[1, 2, 3, 4].map(level => (
          <div key={level} className="mt-8 md:mt-10 md:grid md:grid-cols-[12rem_1fr] md:gap-8">
            <h3 className="mb-2 font-semibold text-emerald-400 md:pt-4">{t(`level.${level}`)}</h3>
            <div className="divide-y divide-white/10 border-y border-white/10">
              {CURRICULUM.filter(mod => mod.level === level).map(mod => (
                <details key={mod.id} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-3 hover:text-emerald-300 sm:gap-4 [&::-webkit-details-marker]:hidden">
                    <span className="w-6 shrink-0 tabular-nums text-zinc-400">{CURRICULUM.indexOf(mod) + 1}</span>
                    <span className="min-w-0 flex-1 font-medium">{mod.title[lang]}</span>
                    <span className="shrink-0 text-sm text-zinc-400">{weekLabel(mod.duration, lang)}</span>
                    <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="pb-5 pl-9 sm:pl-10">
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-300">{mod.description[lang]}</p>
                    <ul className="mt-3 list-disc space-y-1 pl-4 text-[15px] text-zinc-400 marker:text-zinc-600">
                      {mod.lessons[lang].map(lesson => <li key={lesson}>{lesson}</li>)}
                    </ul>
                  </div>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="border-t border-white/10 py-10 sm:py-16">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('home.instructor.title')}</h2>
        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:gap-8">
          <KosovoDevOpsAvatar name={t('home.instructor.name')} className="h-24 w-24 sm:h-32 sm:w-32" />
          <div>
            <p className="text-lg font-semibold">{t('home.instructor.name')}</p>
            <p className="text-zinc-400">{t('home.instructor.role')}</p>
            <p className="mt-3 max-w-2xl leading-relaxed text-zinc-300">{t('home.instructor.bio')}</p>
          </div>
        </div>
      </section>

      <section id="pricing" className="scroll-mt-20 border-t border-white/10 py-10 sm:py-16">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('home.pricing.title')}</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-zinc-300">{t('home.pricing.desc')}</p>
        <p className="mt-3 max-w-2xl leading-relaxed text-zinc-300">{t('home.pricing.support')}</p>
        <Link to={startPath} className="mt-6 flex min-h-12 items-center justify-center rounded-lg bg-emerald-500 px-6 font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 sm:inline-flex">
          {startLabel}
        </Link>
      </section>
    </div>
  );
}
