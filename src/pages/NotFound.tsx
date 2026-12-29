import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <p className="font-mono text-emerald-400 mb-3">404</p>
      <h1 className="text-3xl font-bold mb-3">{t('notfound.title')}</h1>
      <p className="text-zinc-400 mb-8">{t('notfound.text')}</p>
      <Link to="/" className="px-8 py-3.5 bg-white text-zinc-950 font-semibold rounded-full hover:bg-zinc-200">{t('notfound.home')}</Link>
    </div>
  );
}
