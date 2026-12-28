import { Terminal, Github, Linkedin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { INSTRUCTOR } from '../data/instructor';

export default function Footer() {
  const { t } = useLanguage();
  
  return (
    <footer className="w-full bg-zinc-950 border-t border-white/5 pt-10 sm:pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8 md:gap-12 mb-8 sm:mb-20">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 text-emerald-400 mb-3 sm:mb-6 min-h-11 group w-fit">
              <Terminal className="w-6 h-6 group-hover:rotate-12 transition-transform" />
              <span className="font-mono font-bold text-xl tracking-tight text-white transition-colors">ShqipOps</span>
            </Link>
            <p className="text-zinc-400 max-w-sm mb-5 sm:mb-8 text-sm sm:text-base leading-relaxed">
              {t('footer.tagline')}
            </p>
            <div className="flex items-center gap-4">
              {[
                { href: INSTRUCTOR.links.github, label: 'GitHub', Icon: Github },
                { href: INSTRUCTOR.links.linkedin, label: 'LinkedIn', Icon: Linkedin },
              ].map(({ href, label, Icon }) => (
                <a key={label} href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className="p-3 bg-zinc-900 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all border border-white/5">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-2 sm:mb-4 uppercase tracking-widest text-xs">{t('footer.platform')}</h4>
            <ul className="text-zinc-400 text-sm">
              <li><Link to="/#curriculum" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.curriculum')}</Link></li>
              <li><Link to="/#pricing" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.pricing')}</Link></li>
              <li><Link to="/login" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.login')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-2 sm:mb-4 uppercase tracking-widest text-xs">{t('footer.legal')}</h4>
            <ul className="text-zinc-400 text-sm">
              <li><Link to="/terms" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.terms')}</Link></li>
              <li><Link to="/privacy" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link to="/cookies" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.cookies')}</Link></li>
              <li><Link to="/refunds" className="flex min-h-11 items-center hover:text-emerald-400 transition-colors">{t('footer.refunds')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-6">
          <p className="text-zinc-400 text-xs text-center md:text-left">
            © {new Date().getFullYear()} ShqipOps. Built with passion for the Albanian tech community.
          </p>
          <div className="flex items-center gap-2 text-zinc-400 text-xs">
            <span>Made with</span>
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            <span>by the community</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
