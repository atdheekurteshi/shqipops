import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Terminal, LogOut, Globe, Flame, Home, LayoutDashboard, ClipboardCheck, UserRound } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useIsPhone } from '../hooks/useIsPhone';
import { KosovoDevOpsAvatar } from './KosovoDevOpsAvatar';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const isPhone = useIsPhone();
  const isInstructor = user?.role === 'admin' || user?.role === 'instructor';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'sq' : 'en');
  };

  const tabs = [
    { to: '/', label: t('nav.home'), Icon: Home },
    { to: '/dashboard', label: t('nav.dashboard'), Icon: LayoutDashboard },
    ...(isInstructor ? [{ to: '/admin', label: t('nav.instructor'), Icon: ClipboardCheck }] : []),
    { to: '/account', label: t('nav.account_short'), title: t('nav.account'), Icon: UserRound },
  ];

  // The bar and the phone tabs are siblings: a backdrop blur on the parent would pin the tabs to it instead of the screen.
  return (
    <nav aria-label={t('nav.menu')}>
      <div className="fixed z-50 backdrop-blur-xl bg-zinc-900/80 border-white/10 shadow-2xl inset-x-0 top-0 border-b pt-[env(safe-area-inset-top)] sm:inset-x-auto sm:top-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-[calc(100%-2rem)] sm:max-w-5xl sm:border sm:rounded-full sm:pt-0">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to="/" aria-label="ShqipOps" className="flex min-h-11 items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors group">
            <Terminal className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="font-mono font-bold text-base tracking-tight text-white max-[359px]:hidden">ShqipOps</span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-5">
            <button
              onClick={toggleLang}
              className="flex items-center gap-1.5 text-xs font-mono text-zinc-300 hover:text-white transition-colors bg-zinc-800/60 px-3 rounded-full border border-white/5 hover:border-white/10 min-h-11 sm:min-h-[36px]"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              {lang === 'en' ? 'EN' : 'AL'}
            </button>

            {user ? (
              <>
                {(user.current_streak ?? 0) > 0 && (
                  <div title={t('dashboard.streak')} className="flex items-center gap-1.5 px-2.5 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-400 text-xs font-bold">
                    <Flame className="w-3.5 h-3.5 fill-orange-500" />
                    {user.current_streak}
                  </div>
                )}

                {!isPhone && (
                  <>
                    <Link to="/dashboard" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors">
                      {t('nav.dashboard')}
                    </Link>
                    {isInstructor && (
                      <Link to="/admin" className="text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors">
                        {t('nav.instructor')}
                      </Link>
                    )}
                    <Link to="/account" title={t('nav.account')} className="flex items-center gap-2">
                      <KosovoDevOpsAvatar size="sm" name={user.name} role="Kosovo DevOps Engineer" />
                      <span className="text-xs font-mono text-zinc-400 hidden lg:inline-block truncate max-w-[100px]">{user.name}</span>
                    </Link>
                  </>
                )}

                <button
                  onClick={handleLogout}
                  className="flex min-h-11 min-w-11 sm:min-w-0 items-center justify-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white transition-colors -mr-2 sm:mr-0 sm:p-1"
                  title={t('nav.logout')}
                  aria-label={t('nav.logout')}
                >
                  <LogOut className="w-5 h-5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">{t('nav.logout')}</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="flex min-h-11 items-center px-1 text-sm font-medium text-zinc-300 hover:text-white transition-colors">
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="flex min-h-11 sm:min-h-9 items-center px-4 text-sm font-semibold whitespace-nowrap bg-white text-zinc-950 rounded-full hover:bg-zinc-200 transition-colors shadow-md"
                >
                  {t('nav.start')}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {user && isPhone && (
        <div className="phone-tabs fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-zinc-900/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
          {tabs.map(({ to, label, title, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              title={title}
              className={({ isActive }) => `flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${isActive ? 'text-emerald-400' : 'text-zinc-400'}`}
            >
              <Icon aria-hidden className="w-5 h-5" />
              <span className="max-w-full truncate px-1">{label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  );
}
