import { Terminal, Github, Twitter, Linkedin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  
  return (
    <footer className="w-full bg-zinc-950 border-t border-white/5 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 text-emerald-400 mb-6 group w-fit">
              <Terminal className="w-6 h-6 group-hover:rotate-12 transition-transform" />
              <span className="font-mono font-bold text-xl tracking-tight text-white transition-colors">ShqipOps</span>
            </Link>
            <p className="text-zinc-400 max-w-sm mb-8 leading-relaxed">
              {t('footer.tagline') || 'The first professional DevOps bootcamp in Albanian, powered by AI and free for everyone. Master the clouds, from zero to hero.'}
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="p-2 bg-zinc-900 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all border border-white/5">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 bg-zinc-900 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all border border-white/5">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 bg-zinc-900 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all border border-white/5">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">{t('footer.platform') || 'Platform'}</h4>
            <ul className="space-y-4 text-zinc-400 text-sm">
              <li><Link to="/#curriculum" className="hover:text-emerald-400 transition-colors">{t('footer.curriculum') || 'Curriculum'}</Link></li>
              <li><Link to="/#pricing" className="hover:text-emerald-400 transition-colors">{t('footer.pricing') || 'Pricing'}</Link></li>
              <li><Link to="/diagnostics" className="hover:text-emerald-400 transition-colors">{t('footer.system_health') || 'System Health'}</Link></li>
              <li><Link to="/login" className="hover:text-emerald-400 transition-colors">{t('footer.login') || 'Student Login'}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">{t('footer.legal') || 'Legal'}</h4>
            <ul className="space-y-4 text-zinc-400 text-sm">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">{t('footer.terms') || 'Terms of Service'}</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">{t('footer.privacy') || 'Privacy Policy'}</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">{t('footer.cookies') || 'Cookie Policy'}</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-zinc-500 text-xs">
            © {new Date().getFullYear()} ShqipOps. Built with passion for the Albanian tech community.
          </p>
          <div className="flex items-center gap-2 text-zinc-500 text-xs">
            <span>Made with</span>
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            <span>by the community</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
