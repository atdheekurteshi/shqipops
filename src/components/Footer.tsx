import { Terminal, Github, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { INSTRUCTOR } from '../data/instructor';

export default function Footer() {
  const { t } = useLanguage();
  
  return (
    <footer className="w-full bg-zinc-950 border-t border-white/5 pt-10 sm:pt-12 pb-10">
      <div className="max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8 md:gap-12 mb-8 sm:mb-10">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 text-emerald-400 mb-3 sm:mb-6 min-h-11 group w-fit">
              <Terminal className="w-6 h-6" />
              <span className="font-mono font-bold text-xl tracking-tight text-white transition-colors">ShqipOps</span>
            </Link>
            <p className="text-zinc-400 max-w-sm mb-5 sm:mb-8 text-sm sm:text-base leading-relaxed">
              {t('footer.tagline')}
            </p>
            <div className="flex items-center gap-1 -ml-3">
              {[
                { href: INSTRUCTOR.links.github, label: 'GitHub', Icon: Github },
                { href: INSTRUCTOR.links.linkedin, label: 'LinkedIn', Icon: Linkedin },
              ].map(({ href, label, Icon }) => (
                <a key={label} href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-1 sm:mb-2 text-sm">{t('footer.platform')}</h4>
            <ul className="text-zinc-400 text-sm">
              <li><Link to="/#curriculum" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.curriculum')}</Link></li>
              <li><Link to="/#pricing" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.pricing')}</Link></li>
              <li><Link to="/login" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.login')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-1 sm:mb-2 text-sm">{t('footer.legal')}</h4>
            <ul className="text-zinc-400 text-sm">
              <li><Link to="/terms" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.terms')}</Link></li>
              <li><Link to="/privacy" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link to="/cookies" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.cookies')}</Link></li>
              <li><Link to="/refunds" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.refunds')}</Link></li>
            </ul>
          </div>
        </div>

        <p className="border-t border-white/10 pt-6 text-sm text-zinc-400">
          © {new Date().getFullYear()} ShqipOps
        </p>
      </div>
    </footer>
  );
}
