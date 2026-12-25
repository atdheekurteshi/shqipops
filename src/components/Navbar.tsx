import { Link, useNavigate } from 'react-router-dom';
import { Terminal, LogOut, Heart, Globe, Flame } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { KosovoDevOpsAvatar } from './KosovoDevOpsAvatar';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'sq' : 'en');
  };

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-5xl h-14 backdrop-blur-xl bg-zinc-900/80 border border-white/10 rounded-full z-50 transition-all duration-300 shadow-2xl">
      <div className="px-5 sm:px-6 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors group">
          <Terminal className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span className="font-mono font-bold text-base tracking-tight text-white hidden sm:inline-block">ShqipOps</span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <button 
            onClick={toggleLang}
            className="flex items-center gap-1.5 text-xs font-mono text-zinc-300 hover:text-white transition-colors bg-zinc-800/60 px-2.5 py-1.5 rounded-full border border-white/5 hover:border-white/10 min-h-[36px]"
            aria-label="Toggle language"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            {lang === 'en' ? 'EN' : 'AL'}
          </button>

          {user ? (
            <>
              {(user.current_streak ?? 0) > 0 && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-400 text-xs font-bold shadow-[0_0_10px_rgba(249,115,22,0.1)]">
                  <Flame className="w-3.5 h-3.5 fill-orange-500" />
                  {user.current_streak}
                </div>
              )}
              
              <Link to="/dashboard" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors">
                {t('nav.dashboard')}
              </Link>
              
              {(user.role === 'admin' || user.role === 'instructor') && (
                <Link to="/admin" className="text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors">
                  Instructor
                </Link>
              )}
              
              <Link to="/account" title={t('nav.account')} className="flex items-center gap-2">
                <KosovoDevOpsAvatar size="sm" name={user.name} role="Kosovo DevOps Engineer" />
                <span className="text-xs font-mono text-zinc-400 hidden lg:inline-block truncate max-w-[100px]">{user.name}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white transition-colors p-1"
                title={t('nav.logout')}
                aria-label={t('nav.logout')}
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t('nav.logout')}</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors">
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                className="px-4 py-1.5 text-sm font-semibold bg-white text-zinc-950 rounded-full hover:bg-zinc-200 hover:scale-105 transition-all duration-300 shadow-md"
              >
                {t('nav.start')}
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
