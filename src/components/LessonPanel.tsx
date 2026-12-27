import { useEffect, useRef } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { LessonContent } from '../data/lessons';

type Lang = 'en' | 'sq';

const LABELS = {
  en: { goal: 'Lab goal', steps: 'Instructions', expected: 'Expected output (yours may differ slightly)', checklist: 'Checklist', errors: 'Watch out for', previous: 'Previous lesson', next: 'Next lesson' },
  sq: { goal: 'Qëllimi i laboratorit', steps: 'Udhëzimet', expected: 'Rezultati i pritur (juaji mund të ndryshojë pak)', checklist: 'Lista e kontrollit', errors: 'Kini kujdes nga', previous: 'Mësimi i kaluar', next: 'Mësimi tjetër' },
};

const MARKDOWN: Components = {
  p: ({ children }) => <p className="my-3">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  ul: ({ children }) => <ul className="my-3 list-disc space-y-1.5 pl-5">{children}</ul>,
  ol: ({ children, start }) => <ol start={start} className="my-3 list-decimal space-y-1.5 pl-5">{children}</ol>,
  pre: ({ children }) => <pre tabIndex={0} className="my-4 overflow-x-auto rounded-xl border border-white/10 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200 [font-variant-ligatures:none] [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-xs [&_code]:text-inherit">{children}</pre>,
  code: ({ children }) => <code className="break-words rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[0.85em] [font-variant-ligatures:none] text-emerald-300">{children}</code>,
  table: ({ children }) => <div tabIndex={0} className="my-4 overflow-x-auto"><table className="w-full border-collapse text-left">{children}</table></div>,
  th: ({ children }) => <th className="border-b border-white/20 px-3 py-2 font-semibold text-white">{children}</th>,
  td: ({ children }) => <td className="border-b border-white/5 px-3 py-2 align-top">{children}</td>,
};

function Markdown({ children }: { children: string }) {
  return (
    <div className="text-base sm:text-sm leading-relaxed text-zinc-300">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN}>{children}</ReactMarkdown>
    </div>
  );
}

function Label({ children }: { children: string }) {
  return <h5 className="mb-1 text-xs font-bold uppercase tracking-wider text-zinc-400">{children}</h5>;
}

interface LessonPanelProps {
  lessons: LessonContent[];
  active: LessonContent | null;
  onSelect: (lesson: LessonContent) => void;
  lang: Lang;
}

export default function LessonPanel({ lessons, active, onSelect, lang }: LessonPanelProps) {
  const article = useRef<HTMLElement>(null);
  const moved = useRef(false);
  const labels = LABELS[lang];

  // Bring the new lesson into view after a choice, but not when the page first opens.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    article.current?.focus({ preventScroll: true });
    article.current?.scrollIntoView({ block: 'start' });
  }, [active]);

  if (!active) return null;
  const index = lessons.indexOf(active);
  const select = (lesson: LessonContent) => {
    if (lesson === active) return;
    moved.current = true;
    onSelect(lesson);
  };
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return (
    <>
      <ol className="mb-4 sm:mb-6 grid grid-cols-1 gap-2 sm:gap-3 sm:grid-cols-2">
        {lessons.map((lesson, i) => {
          const current = lesson === active;
          return (
            <li key={lesson.id}>
              <button
                type="button"
                aria-current={current ? 'step' : undefined}
                onClick={() => select(lesson)}
                className={`flex h-full min-h-12 w-full cursor-pointer items-center gap-3 sm:gap-4 rounded-xl border p-2.5 sm:p-4 text-left text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-emerald-400 ${current ? 'border-emerald-500/40 bg-emerald-500/10 text-white' : 'border-white/5 bg-zinc-950/50 text-zinc-300 hover:border-emerald-500/30 hover:bg-zinc-900 hover:text-white'}`}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs ${current ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-400' : 'border-white/5 bg-zinc-800 text-zinc-400'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {lesson.title[lang]}
              </button>
            </li>
          );
        })}
      </ol>

      <article ref={article} tabIndex={-1} aria-labelledby="lesson-title" className="min-w-0 scroll-mt-32 rounded-2xl border border-emerald-500/10 bg-zinc-900/50 p-4 sm:p-6 outline-none">
        <h4 id="lesson-title" className="text-xl font-bold tracking-tight text-emerald-400">{active.title[lang]}</h4>
        <Markdown>{active.content[lang]}</Markdown>

        <div className="mt-6 border-t border-white/10 pt-6">
          <Label>{labels.goal}</Label>
          <p className="text-base sm:text-sm leading-relaxed text-zinc-300">{active.labGoal[lang]}</p>
          <div className="mt-5">
            <Label>{labels.steps}</Label>
            <Markdown>{active.instructions[lang]}</Markdown>
          </div>
          <div className="mt-5">
            <Label>{labels.expected}</Label>
          </div>
          <pre tabIndex={0} className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-400">{active.expectedOutput}</pre>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-white/5 bg-zinc-950 p-4">
            <Label>{labels.checklist}</Label>
            <ul className="mt-2 space-y-2">
              {active.validationChecklist[lang].map(item => (
                <li key={item} className="flex items-start gap-2 text-[15px] sm:text-sm text-zinc-300">
                  <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">
            <Label>{labels.errors}</Label>
            <ul className="mt-2 space-y-2">
              {active.commonErrors[lang].map(error => (
                <li key={error} className="flex items-start gap-2 text-[15px] sm:text-sm text-rose-200">
                  <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span><ReactMarkdown components={{ ...MARKDOWN, p: ({ children }) => <>{children}</> }}>{error}</ReactMarkdown></span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-between gap-3">
          {previous ? (
            <button type="button" onClick={() => select(previous)} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-4 text-sm text-zinc-300 hover:bg-zinc-800">
              <ArrowLeft aria-hidden className="h-4 w-4" /> {labels.previous}
            </button>
          ) : <span />}
          {next && (
            <button type="button" onClick={() => select(next)} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20">
              {labels.next} <ArrowRight aria-hidden className="h-4 w-4" />
            </button>
          )}
        </div>
      </article>
    </>
  );
}
