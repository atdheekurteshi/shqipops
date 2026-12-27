import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ChevronDown, ShieldCheck, Container, CheckCircle2, Layers, BookOpen } from 'lucide-react';
import { CURRICULUM } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useIsPhone } from '../hooks/useIsPhone';
import { weekLabel } from '../services/weekLabel';
import { KosovoDevOpsAvatar } from '../components/KosovoDevOpsAvatar';

export default function Home() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const isPhone = useIsPhone();
  const startPath = user ? '/dashboard' : '/register';
  const [activeLevel, setActiveLevel] = useState<number>(0); // 0 = All

  const filteredModules = activeLevel === 0 
    ? CURRICULUM 
    : CURRICULUM.filter(m => m.level === activeLevel);

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full max-w-7xl mx-auto px-4 py-8 md:py-16 flex flex-col items-center text-center relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900/80 backdrop-blur-md text-emerald-400 text-xs font-mono mb-5 sm:mb-8 border border-white/10 shadow-xl"
        >
          <Sparkles className="w-4 h-4" />
          <span>{t('home.hero.badge')}</span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-[2.75rem] sm:text-5xl md:text-7xl font-bold tracking-tighter mb-6 leading-[1.1]"
        >
          {t('home.hero.title1')} <br className="hidden md:block" />
          <span className="text-gradient">{t('home.hero.title2')}</span>.
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-base md:text-lg text-zinc-400 max-w-2xl mb-7 sm:mb-10 font-normal sm:font-light leading-relaxed"
        >
          {t('home.hero.subtitle')}
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto"
        >
          <Link to={startPath} className="group flex items-center justify-center gap-2 px-8 py-3.5 bg-white text-zinc-950 font-semibold rounded-full hover:bg-zinc-200 hover:scale-105 transition-all duration-300 text-base shadow-[0_0_30px_rgba(255,255,255,0.2)]">
            {t('home.hero.start')}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a href="#curriculum" className="flex items-center justify-center px-8 py-3.5 bg-zinc-900/50 backdrop-blur-md text-white font-semibold rounded-full border border-white/10 hover:bg-zinc-800 hover:border-white/20 transition-all duration-300 text-base">
            {t('home.hero.curriculum')}
          </a>
        </motion.div>
      </section>

      {/* Structured Curriculum Section with Clean Level Filter Tabs */}
      <section id="curriculum" className="w-full max-w-7xl mx-auto px-4 py-10 md:py-16 border-t border-white/5">
        <div className="text-center mb-6 sm:mb-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">{t('home.roadmap.title')}</h2>
          <p className="text-zinc-400 text-base max-w-xl mx-auto">{t('home.roadmap.subtitle')}</p>
        </div>

        {/* Clean Level Tabs */}
        <div className="grid grid-cols-[1.35fr_repeat(4,1fr)] sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-1 sm:gap-2 mb-6 sm:mb-10 max-w-3xl mx-auto p-1.5 bg-zinc-900/60 backdrop-blur-md border border-white/10 rounded-2xl">
          <button
            onClick={() => setActiveLevel(0)}
            aria-pressed={activeLevel === 0}
            className={`min-h-11 px-1 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
              activeLevel === 0
                ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="hidden sm:block w-4 h-4" />
            <span>{t('level.all')}</span>
          </button>
          {[1, 2, 3, 4].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setActiveLevel(lvl)}
              aria-pressed={activeLevel === lvl}
              className={`min-h-11 px-1 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 ${
                activeLevel === lvl
                  ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {t('level.label')} {lvl}
            </button>
          ))}
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <AnimatePresence mode="popLayout">
            {filteredModules.map((mod, i) => (
              <motion.div 
                key={mod.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="group relative bg-zinc-900/50 backdrop-blur-sm border border-white/10 rounded-3xl p-5 sm:p-7 hover:bg-zinc-900/90 hover:border-emerald-500/30 transition-all duration-300 flex flex-col"
              >
                <div className="flex justify-between items-start mb-3 sm:mb-5">
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-800 border border-white/10 text-emerald-400 font-mono text-xs font-bold">
                    #{CURRICULUM.findIndex(m => m.id === mod.id) + 1}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">
                      {t('level.label')} {mod.level}
                    </span>
                    <span className="text-xs font-mono text-zinc-400 px-2 py-0.5 bg-zinc-800/60 rounded border border-white/5">
                      {weekLabel(mod.duration, lang)}
                    </span>
                  </div>
                </div>
                
                <h3 className="text-xl font-bold mb-2 tracking-tight text-white group-hover:text-emerald-300 transition-colors">{mod.title[lang]}</h3>
                <p className="text-zinc-400 text-sm mb-3 sm:mb-6 leading-relaxed flex-grow">{mod.description[lang]}</p>
                
                <details open={!isPhone} className="group/lessons mt-auto border-t border-white/5 sm:pt-4">
                  <summary className="flex sm:hidden min-h-12 -mb-3 cursor-pointer list-none items-center justify-between text-sm font-medium text-emerald-400 [&::-webkit-details-marker]:hidden">
                    {mod.lessons[lang].length} {t('home.lessons')}
                    <ChevronDown aria-hidden className="w-4 h-4 transition-transform group-open/lessons:rotate-180" />
                  </summary>
                  <div className="space-y-2 pt-3 sm:pt-0">
                  {mod.lessons[lang].map((lesson, j) => (
                    <div key={j} className="flex items-start gap-2.5 text-sm sm:text-xs text-zinc-300">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      <span className="leading-snug">{lesson}</span>
                    </div>
                  ))}
                  </div>
                </details>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* Instructor Section */}
      <section className="w-full max-w-7xl mx-auto px-4 py-10 md:py-16 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16">
          <div className="w-36 h-36 md:w-64 md:h-64 shrink-0 relative">
            <KosovoDevOpsAvatar 
              size="xl" 
              name="Atdhe Kurteshi" 
              role="Lead DevOps Architect (Kosovo)"
              className="w-full h-full shadow-[0_0_50px_rgba(16,185,129,0.3)]"
            />
          </div>
          <div className="text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-xs font-mono mb-4">
              {t('home.instructor.badge')} • Kosovo Tech Ambassador
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 sm:mb-6 tracking-tight">{t('home.instructor.title')}</h2>
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed max-w-2xl mb-6 sm:mb-8 font-normal sm:font-light italic">
              {t('home.instructor.quote')}
            </p>
            <div className="mb-8 flex flex-wrap gap-3">
              {['Accenture', 'Avanade', 'Post.at', 'Raiffeisen'].map((corp) => (
                <span key={corp} className="px-3 py-1 bg-zinc-900 border border-white/5 rounded-lg text-xs text-zinc-400 font-mono tracking-widest uppercase">
                  Ex-{corp}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                <div className="text-emerald-400 font-bold text-lg leading-none mb-1">200+</div>
                <div className="text-xs text-zinc-400 uppercase tracking-widest">Azure Pipelines</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                <div className="text-emerald-400 font-bold text-lg leading-none mb-1">25%</div>
                <div className="text-xs text-zinc-400 uppercase tracking-widest">Downtime Reduction</div>
              </div>
            </div>
            <div>
              <p className="text-white font-bold text-xl">{t('home.instructor.name')}</p>
              <p className="text-zinc-500 text-sm font-mono tracking-widest uppercase">{t('home.instructor.role')} • Prishtinë, Kosovë</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="w-full max-w-7xl mx-auto px-4 py-10 md:py-16 border-t border-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-center">
          <div className="text-left">
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-5 sm:mb-8 tracking-tighter leading-none">{t('home.pricing.title')}</h2>
            <p className="text-zinc-400 text-base sm:text-xl mb-7 sm:mb-12 leading-relaxed max-w-xl">
              {t('home.pricing.desc')}
            </p>
            
            <div className="space-y-4 sm:space-y-6 mb-8 sm:mb-12">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 sm:gap-4 text-base sm:text-lg">
                  <div className="w-6 h-6 shrink-0 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <span className="text-zinc-200">{t(`home.pricing.feature${i}`)}</span>
                </div>
              ))}
            </div>

            <Link 
              to={startPath} 
              className="flex sm:inline-flex items-center justify-center px-10 py-4 sm:py-5 bg-white text-zinc-950 font-bold rounded-full hover:bg-zinc-200 hover:scale-105 transition-all duration-300 shadow-2xl shadow-white/10"
            >
              {t('home.pricing.btn')}
            </Link>
            <p className="mt-4 sm:mt-6 text-center sm:text-left text-sm text-zinc-400">{t('home.pricing.nocredit')}</p>
          </div>

          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-3xl sm:rounded-[40px] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
            <div className="relative bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-3xl sm:rounded-[40px] p-6 sm:p-10 md:p-16 overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl" />
              
              <div className="space-y-7 sm:space-y-12">
                <div className="flex justify-between items-end border-b border-white/5 pb-8">
                  <div className="text-left">
                    <p className="text-xs font-mono text-zinc-500 mb-2 tracking-widest">{t('home.pricing.support_label')}</p>
                    <p className="text-4xl font-bold text-zinc-400">$19</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono text-emerald-400 mb-2 tracking-widest">{t('home.pricing.your_price')}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl sm:text-6xl font-bold text-white">{t('home.pricing.your_amount')}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 text-left">
                  <p className="text-xs font-mono text-zinc-500 tracking-widest uppercase">{t('home.pricing.membership_includes')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="flex items-center gap-3 text-sm text-zinc-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {t(`home.pricing.include${i}`)}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-8 border-t border-white/5 text-left">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-mono text-emerald-400 font-bold tracking-widest uppercase">{t('home.pricing.lifetime')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
