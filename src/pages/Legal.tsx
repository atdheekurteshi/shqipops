import { useLanguage } from '../contexts/LanguageContext';
import { LEGAL, LEGAL_UPDATED, type LegalPage } from '../data/legal';
import { operatorComplete } from '../data/operator';

export default function Legal({ page }: { page: LegalPage }) {
  const { lang, t } = useLanguage();
  const document = LEGAL[lang][page];
  return (
    <article className="max-w-3xl mx-auto px-4 py-12 text-zinc-300 leading-relaxed">
      <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">{document.title}</h1>
      <p className="text-sm text-zinc-500 mb-6">{t('legal.updated')} {LEGAL_UPDATED}</p>
      {!operatorComplete && <p role="note" className="mb-8 p-4 border border-amber-400 text-amber-200 rounded-xl">{t('legal.draft')}</p>}
      <p className="mb-10">{document.intro}</p>
      {document.sections.map(section => (
        <section key={section.heading} className="mb-9">
          <h2 className="text-xl font-bold text-white mb-3">{section.heading}</h2>
          {section.body.map(text => <p key={text} className="mb-3">{text}</p>)}
          {section.list && <ul className="list-disc pl-6 space-y-1.5">{section.list.map(item => <li key={item}>{item}</li>)}</ul>}
        </section>
      ))}
    </article>
  );
}
