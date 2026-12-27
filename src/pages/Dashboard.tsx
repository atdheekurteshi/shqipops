import {createDashboardOptional,usageReceipt,roadmapReceipt,type AiUsage} from '../services/dashboardOptional';
import {createDashboardLoader} from '../services/dashboardState';
import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { CURRICULUM } from '../constants';
import { CheckCircle2, Heart, PlayCircle, Sparkles, Award, Download, Zap, Compass, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';
import { useLanguage } from '../contexts/LanguageContext';
import { apiFetch } from '../services/api';
import { createCheckoutLifecycle } from '../services/checkoutLifecycle';
import { TOKEN_KEY } from '../services/api';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import { weekLabel } from '../services/weekLabel';
import { KosovoDevOpsAvatar } from '../components/KosovoDevOpsAvatar';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [aiUsage,setAiUsage]=useState<AiUsage|null>(null);
  const [usageBusy,setUsageBusy]=useState(false);
  const [usageError,setUsageError]=useState<string|null>(null);
  const [loading, setLoading] = useState(true);
  const [dashboardReady,setDashboardReady]=useState(false);
  const [dashboardError,setDashboardError]=useState<string|null>(null);
  const [rankingWarning,setRankingWarning]=useState<string|null>(null);
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
  const [paymentChecking, setPaymentChecking] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { lang, t } = useLanguage();

  // AI Roadmap state
  const [targetGoal, setTargetGoal] = useState('Junior Cloud & DevOps Engineer');
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [roadmapOutput, setRoadmapOutput] = useState<string | null>(null);

  const [roadmapError,setRoadmapError]=useState<string|null>(null);
  const roadmapContext=JSON.stringify([localStorage.getItem(TOKEN_KEY),lang,targetGoal,progress]);
  const currentRoadmap=useRef(roadmapContext);currentRoadmap.current=roadmapContext;
  const usageActions=useRef<ReturnType<typeof createDashboardOptional<AiUsage>>|null>(null);
  usageActions.current ??=createDashboardOptional(apiFetch,()=>localStorage.getItem(TOKEN_KEY)||'',usageReceipt,{busy:setUsageBusy,error:setUsageError,result:setAiUsage},'AI usage could not be verified. Refresh to check again; lessons remain available.');
  const roadmapActions=useRef<ReturnType<typeof createDashboardOptional<string>>|null>(null);
  roadmapActions.current ??=createDashboardOptional(apiFetch,()=>JSON.stringify([localStorage.getItem(TOKEN_KEY),currentRoadmap.current]),roadmapReceipt,{busy:setIsGeneratingRoadmap,error:setRoadmapError,result:setRoadmapOutput},'Roadmap could not be verified. Your goal is retained; refresh usage before trying again. An attempt may already have been counted.');
  const refreshAiUsage=()=>{setAiUsage(null);return usageActions.current!.run('/api/ai/usage');};
  useEffect(()=>{void refreshAiUsage();return()=>usageActions.current?.cancel();},[]);
  useEffect(()=>{roadmapActions.current?.cancel();setIsGeneratingRoadmap(false);setRoadmapOutput(null);setRoadmapError(null);return()=>roadmapActions.current?.cancel();},[roadmapContext]);
  const stopRoadmap=()=>{roadmapActions.current?.cancel();setIsGeneratingRoadmap(false);setRoadmapError('Stopped waiting. A server attempt may already have been counted. Your goal is retained; refresh usage before retrying.');};
  const handleGenerateRoadmap=async()=>{
    if(isGeneratingRoadmap)return;
    if(!targetGoal.trim()||targetGoal.length>1024){setRoadmapError('Enter a career goal of 1–1024 characters.');return;}
    if(!aiUsage?.enabled||aiUsage.remaining<=0){setRoadmapError('AI is unavailable or no verified attempts remain. Refresh usage before trying again.');return;}
    setRoadmapOutput(null);setAiUsage(null);
    await roadmapActions.current!.run('/api/ai/roadmap',{completedModules:Object.keys(progress).filter(k=>progress[k]),targetGoal:targetGoal.trim(),language:lang});
  };

  const dashboardLoader=useRef<ReturnType<typeof createDashboardLoader>|null>(null);
  dashboardLoader.current ??=createDashboardLoader(apiFetch,CURRICULUM.map(m=>m.id),snapshot=>{
    setUser(snapshot.user);setProgress(snapshot.progress);if(snapshot.leaderboard!==null)setLeaderboard(snapshot.leaderboard);
    setRankingWarning(snapshot.warning);setDashboardError(null);setDashboardReady(true);
  },setDashboardError,setLoading);
  useEffect(()=>{void dashboardLoader.current!.load();return()=>dashboardLoader.current?.cancel();},[]);
  const reloadDashboard=()=>{setDashboardError(null);void dashboardLoader.current!.load();};

  const paymentActions=useRef<ReturnType<typeof createCheckoutLifecycle>|null>(null);
  paymentActions.current ??=createCheckoutLifecycle(apiFetch,()=>localStorage.getItem(TOKEN_KEY)||'',{
    busy:mode=>{setCheckoutBusy(mode==='checkout');setPaymentChecking(mode==='verify');},
    message:setPaymentMessage,clear:()=>setShowSuccessModal(false),
    verified:account=>{setUser(account);setShowSuccessModal(true);setPaymentMessage(null);},
    redirect:url=>window.location.assign(url)
  });
  const handleContribute=()=>paymentActions.current!.checkout();
  const verifyReturnedPayment=()=>paymentActions.current!.verify(searchParams.get('session_id')||'');
  useEffect(()=>{
    setCheckoutBusy(false);setPaymentChecking(false);setShowSuccessModal(false);setPaymentMessage(null);
    if(searchParams.get('payment')==='success')void verifyReturnedPayment();
    return()=>paymentActions.current?.cancel();
  },[searchParams]);

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    navigate('/dashboard', { replace: true });
  };

  const [showCertificate, setShowCertificate] = useState(false);
  const [dashLevelFilter, setDashLevelFilter] = useState<number>(0);

  const handlePrintCertificate = () => {
    window.print();
  };

  if (loading&&!dashboardReady) return <DashboardSkeleton />;
  if(!dashboardReady)return <section className="max-w-3xl mx-auto p-6"><h1 className="text-2xl font-bold">Dashboard unavailable</h1><p role="alert">{dashboardError}</p><p>Unconfirmed progress is not shown as zero. Your saved learning has not been changed.</p><button onClick={reloadDashboard} className="min-h-[44px] p-3 underline">Reload dashboard data</button><Link to="/login" className="p-3 underline">Sign in again</Link></section>;

  const completedCount = Object.values(progress).filter(Boolean).length;
  const totalModules = CURRICULUM.length;
  const progressPercent = Math.round((completedCount / totalModules) * 100);
  const isFullyCompleted = completedCount === totalModules;

  const nextModule = CURRICULUM.find(m => !progress[m.id]);
  const streak = user?.current_streak || 0;
  const reloadButton = (
    <button disabled={loading} onClick={reloadDashboard} className="min-h-11 text-sm text-zinc-400 underline hover:text-white disabled:opacity-50">
      {lang === 'sq' ? 'Rifresko të dhënat e panelit' : 'Reload dashboard data'}
    </button>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 sm:py-8 relative">
      {dashboardError && <div role="alert" className="p-4 mb-4 border border-amber-400/60 rounded-xl text-sm"><p>{dashboardError}</p></div>}
      {loading&&<p role="status" className="mb-4 text-sm text-zinc-400">{lang==='sq'?'Po rifreskohen të dhënat…':'Refreshing confirmed dashboard data…'}</p>}
      {dashboardError && reloadButton}
      {paymentChecking && <p role="status">Checking payment confirmation...</p>}
      {(paymentChecking||checkoutBusy)&&<button className="min-h-[44px] p-3 underline" onClick={()=>paymentActions.current?.cancel(true)}>Stop waiting for payment response</button>}
      {paymentMessage && <div role="alert" className="border border-amber-400 rounded-xl p-4 mb-6"><p>{paymentMessage}</p>
        {searchParams.get('session_id') && <button disabled={paymentChecking||checkoutBusy} onClick={verifyReturnedPayment} className="underline">Check payment again</button>}
      </div>}
      {showCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm print:bg-white print:p-0">
          <div className="bg-zinc-900 border border-emerald-500/30 rounded-2xl p-6 sm:p-12 max-w-3xl w-full max-h-full overflow-y-auto print:max-h-none print:overflow-visible shadow-[0_0_50px_rgba(16,185,129,0.15)] text-center relative print:bg-white print:border-none print:shadow-none print:text-black">
            <button onClick={() => setShowCertificate(false)} aria-label={lang === 'sq' ? 'Mbyll' : 'Close'} className="absolute top-2 right-2 w-11 h-11 text-zinc-400 hover:text-white print:hidden">✕</button>
            
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 to-cyan-500" />
            
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-8 border border-emerald-500/20 print:border-emerald-500 print:bg-emerald-50">
              <Award className="w-8 h-8 sm:w-12 sm:h-12 text-emerald-500" />
            </div>
            
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white mb-2 print:text-black">{t('dashboard.certificate.title')}</h1>
            <p className="text-zinc-400 mb-5 sm:mb-12 print:text-gray-600">{t('dashboard.certificate.this_certifies')}</p>
            
            <h2 className="text-3xl sm:text-5xl font-bold text-emerald-400 mb-6 sm:mb-12 font-serif border-b border-white/10 pb-3 sm:pb-4 inline-block sm:px-12 max-w-full break-words print:text-emerald-600 print:border-gray-300">{user?.name}</h2>
            
            <p className="text-zinc-300 text-base sm:text-lg max-w-xl mx-auto mb-8 sm:mb-16 print:text-gray-700">
              {t('dashboard.certificate.description')}
            </p>
            
            <div className="flex justify-between items-end gap-4 sm:px-12">
              <div className="text-left">
                <div className="border-b border-white/20 pb-2 mb-2 sm:w-48 print:border-gray-400">
                  <span className="font-mono text-emerald-400 print:text-emerald-600">{new Date().toLocaleDateString()}</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-400 uppercase tracking-wider sm:tracking-widest print:text-gray-500">{t('dashboard.certificate.date')}</p>
              </div>
              <div className="text-right">
                <div className="border-b border-white/20 pb-2 mb-2 sm:w-48 print:border-gray-400">
                  <span className="font-serif italic text-xl text-white print:text-black">Atdhe Kurteshi</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-400 uppercase tracking-wider sm:tracking-widest print:text-gray-500">{t('dashboard.certificate.instructor')}</p>
              </div>
            </div>

            <button 
              onClick={handlePrintCertificate}
              className="mt-8 sm:mt-12 min-h-12 px-8 py-3 bg-emerald-500 text-zinc-950 font-bold rounded-xl hover:bg-emerald-400 transition-all shadow-lg print:hidden flex items-center gap-2 mx-auto"
            >
              <Download className="w-5 h-5" />
              {t('dashboard.certificate.download')}
            </button>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-amber-500/30 rounded-2xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(245,158,11,0.15)] text-center animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-8 h-8 text-amber-400 fill-amber-400 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">{t('dashboard.thanks')}</h2>
            <p className="text-zinc-300 mb-6">
              Thank you for your generous contribution. Your support keeps ShqipOps running and accessible to everyone.
              <br/><br/>
              You have officially unlocked <strong className="text-amber-400">PRO Status</strong>!
            </p>
            <button
              onClick={closeSuccessModal}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:from-amber-400 hover:to-orange-400 transition-all shadow-lg"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-5 sm:mb-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-1 sm:mb-2">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight break-words min-w-0">{t('dashboard.welcome')}, {user?.name}</h1>
            {user?.is_contributor ? (
              <span className="px-3 py-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider rounded-full flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
                <Heart className="w-3 h-3 fill-amber-500" />
                {t('nav.pro')}
              </span>
            ) : null}
          </div>
          <p className="text-zinc-400 text-sm sm:text-lg">{t('dashboard.subtitle')}</p>
        </div>
        
        {!user?.is_contributor && (
          <button 
            disabled={checkoutBusy||paymentChecking}
            onClick={handleContribute}
            className="group hidden sm:flex min-h-11 items-center gap-2 px-5 py-2.5 bg-zinc-900/80 backdrop-blur-sm border border-white/10 rounded-xl hover:bg-zinc-800 hover:border-rose-500/30 transition-all duration-300 text-sm font-medium shadow-lg"
          >
            <Heart className="w-4 h-4 text-rose-400 group-hover:fill-rose-400 transition-colors" />
            {t('dashboard.support')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 sm:gap-6 mb-8 sm:mb-12">
        <div className="lg:col-span-2 glass-panel rounded-3xl p-5 sm:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
          <div className="relative z-10">
            <div className="flex justify-between items-end gap-3 mb-4 sm:mb-6">
              <div>
                <div className="text-xs sm:text-sm font-medium text-zinc-400 mb-1 uppercase tracking-wider font-mono">{t('dashboard.progress')}</div>
                <div className="text-4xl sm:text-5xl font-bold tracking-tighter">{progressPercent}%</div>
              </div>
              <div className="text-sm font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 whitespace-nowrap shrink-0">
                {completedCount} / {totalModules} {t('dashboard.modules')}
              </div>
            </div>
            <div className="w-full h-4 bg-zinc-950/50 rounded-full overflow-hidden border border-white/5 p-0.5 mb-5 sm:mb-6" role="progressbar" aria-label={t('dashboard.progress')} aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                style={{ width: `${progressPercent}%` }}
              >
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px] animate-[shimmer_2s_linear_infinite]" />
              </div>
            </div>
            
            {nextModule && (
              <Link to={`/module/${nextModule.id}`} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-emerald-500 px-4 py-2.5 text-zinc-950 transition-colors hover:bg-emerald-400">
                <span className="min-w-0">
                  <span className="block text-xs font-medium">{t(completedCount === 0 ? 'dashboard.start' : 'dashboard.continue')}</span>
                  <span className="block font-bold leading-snug">{nextModule.title[lang]}</span>
                </span>
                <PlayCircle aria-hidden className="w-6 h-6 shrink-0" />
              </Link>
            )}

            {isFullyCompleted && (
              <button 
                onClick={() => setShowCertificate(true)}
                className="w-full py-3 bg-emerald-500/20 text-emerald-400 font-bold rounded-xl border border-emerald-500/30 hover:bg-emerald-500/30 transition-all flex items-center justify-center gap-2"
              >
                <Award className="w-5 h-5" />
                {t('dashboard.claim_certificate')}
              </button>
            )}
          </div>
        </div>

        {/* Streak Display */}
        <div className="glass-panel rounded-3xl px-5 py-3 sm:p-6 flex sm:flex-col items-center sm:justify-center gap-4 sm:text-center">
          <div className="w-11 h-11 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
            <Zap className="w-5 h-5 sm:w-8 sm:h-8 text-orange-500 fill-orange-500/20" />
          </div>
          <div>
            <div className="text-xl sm:text-3xl font-bold text-white sm:mb-1">{streak} {t(streak === 1 ? 'dashboard.streak_day' : 'dashboard.streak_days')}</div>
            <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider">{t('dashboard.streak')}</div>
          </div>
        </div>

        {/* Global Leaderboard */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6 relative overflow-hidden flex flex-col">
          <div className="mb-3 sm:mb-4">
            <h3 className="font-bold text-white tracking-tight">{t('dashboard.leaderboard')}</h3>
          </div>
          <div className="space-y-3 flex-1">
            {rankingWarning&&<p role="status">{rankingWarning}</p>}
            {!rankingWarning&&leaderboard.length===0&&<p className="text-sm text-zinc-500">{t('dashboard.leaderboard.empty')}</p>}
            {leaderboard.map((entry, idx) => (
              <div key={idx} className="flex items-center gap-2.5 p-2 rounded-xl bg-zinc-950/40 border border-white/5 hover:border-emerald-500/20 transition-colors">
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${idx === 0 ? 'bg-amber-500 text-zinc-950' : idx === 1 ? 'bg-zinc-300 text-zinc-950' : idx === 2 ? 'bg-orange-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                  {idx + 1}
                </div>
                <KosovoDevOpsAvatar size="sm" name={entry.name} role="Kosovo DevOps Engineer" className="shrink-0 scale-90" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">{entry.name}</div>
                  <div className="text-xs text-zinc-400">{entry.completed_count} {t('dashboard.leaderboard.completed')}</div>
                </div>
                {idx === 0 && <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Curriculum Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">{t('dashboard.curriculum')}</h2>
          <p className="text-sm text-zinc-400">{t('dashboard.choose_level')}</p>
        </div>

        {/* Level Selector */}
        <div className="grid grid-cols-[1.35fr_repeat(4,1fr)] sm:flex items-center gap-1 sm:gap-1.5 p-1 bg-zinc-900/80 border border-white/10 rounded-xl">
          <button
            onClick={() => setDashLevelFilter(0)}
            aria-pressed={dashLevelFilter === 0}
            className={`min-h-11 px-1 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              dashLevelFilter === 0
                ? 'bg-emerald-500 text-zinc-950 font-bold shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {t('level.all')}
          </button>
          {[1, 2, 3, 4].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setDashLevelFilter(lvl)}
              aria-pressed={dashLevelFilter === lvl}
              className={`min-h-11 px-1 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                dashLevelFilter === lvl
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t('level.label')} {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        {[1, 2, 3, 4]
          .filter((lvl) => dashLevelFilter === 0 || dashLevelFilter === lvl)
          .map((level) => {
            const levelModules = CURRICULUM.filter((m) => m.level === level);
            return (
              <div key={level} className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="text-lg font-bold text-emerald-400 tracking-tight">
                    {t(`level.${level}`)}
                  </h3>
                  <span className="text-xs font-mono text-zinc-400 shrink-0">
                    {levelModules.filter((m) => progress[m.id]).length}/{levelModules.length} {t('dashboard.done')}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {levelModules.map((mod) => {
                    const i = CURRICULUM.findIndex((m) => m.id === mod.id);
                    const isCompleted = progress[mod.id];
                    return (
                      <Link
                        key={mod.id}
                        to={`/module/${mod.id}`}
                        className="group block bg-zinc-900/40 border border-white/10 rounded-2xl p-3 sm:p-5 hover:bg-zinc-900/80 hover:border-emerald-500/30 transition-all duration-300"
                      >
                        <div className="flex items-center gap-3 sm:gap-4">
                          <div className="shrink-0">
                            {isCompleted ? (
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded-xl bg-zinc-800/80 border border-white/10 flex items-center justify-center group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10 transition-colors">
                                <span className="font-mono text-xs text-zinc-400 group-hover:text-emerald-400 font-bold">
                                  {(i + 1).toString().padStart(2, '0')}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 sm:mb-1">
                              <h3 className="text-base font-bold leading-snug text-white sm:truncate group-hover:text-emerald-300 transition-colors">
                                {mod.title[lang]}
                              </h3>
                              <span className="hidden sm:inline-flex shrink-0 text-xs font-mono text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded border border-white/5">
                                {weekLabel(mod.duration, lang)}
                              </span>
                            </div>
                            <p className="text-sm sm:text-xs text-zinc-400 line-clamp-2 sm:line-clamp-1 leading-snug sm:leading-relaxed">
                              {mod.description[lang]}
                            </p>
                          </div>

                          <div className="hidden sm:flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-950 border border-white/5 group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10 transition-colors shrink-0">
                            <PlayCircle className="w-5 h-5 text-zinc-400 group-hover:text-emerald-400" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
      </div>

      {/* AI Career Roadmap Generator */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 mt-10 sm:mt-12 mb-6 border border-emerald-500/20 bg-gradient-to-r from-emerald-950/30 to-zinc-950/60 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg tracking-tight flex items-center gap-2">
                <span>{lang === 'sq' ? 'Plani AI i Karrierës tuaj DevOps' : 'Personalized AI DevOps Career Roadmap'}</span>
              </h3>
              <p className="text-sm text-zinc-400">
                {lang === 'sq' ? 'Gjeneroni një udhërrëfyes të personalizuar të përshtatur me progresin tuaj' : 'Generate a customized step-by-step career plan tailored to your module progress'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="text"
              aria-label={lang === 'sq' ? 'Qëllimi i karrierës' : 'Career goal'}
              maxLength={1024}
              value={targetGoal}
              onChange={e => setTargetGoal(e.target.value)}
              placeholder={lang === 'sq' ? 'P.sh. Cloud Architect, DevOps Engineer' : 'e.g. Cloud Architect, SRE'}
              className="min-h-[44px] bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-emerald-500 outline-none w-full sm:w-64"
            />
            <button
              onClick={handleGenerateRoadmap}
              disabled={isGeneratingRoadmap||!aiUsage?.enabled||aiUsage.remaining<=0}
              className="min-h-[44px] px-4 py-2 bg-emerald-500 text-zinc-950 font-bold rounded-xl text-sm hover:bg-emerald-400 transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
            >
              {isGeneratingRoadmap ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{lang === 'sq' ? 'Gjenero Planin' : 'Generate Plan'}</span>
            </button>
          </div>
        </div>

        {isGeneratingRoadmap&&<p role="status">{lang === 'sq' ? 'Plani po përgatitet…' : 'Generating optional AI roadmap…'}</p>}
        {isGeneratingRoadmap&&<button className="min-h-[44px] p-3 underline" onClick={stopRoadmap}>{lang === 'sq' ? 'Mos e prit planin' : 'Stop waiting for roadmap'}</button>}
        {roadmapError&&<p role="alert">{roadmapError}</p>}
        <p className="text-xs text-zinc-400">{lang === 'sq' ? 'Këshilla nga AI: nuk janë vlerësim i verifikuar dhe nuk ruhen te progresi juaj.' : 'Optional AI-generated guidance; not a verified assessment or saved learning record.'}</p>
        {roadmapOutput && (
          <div className="mt-4 p-5 rounded-2xl bg-zinc-950/80 border border-emerald-500/30 text-sm text-zinc-300 space-y-2">
            <div className="prose prose-invert prose-emerald max-w-none text-sm leading-relaxed">
              <ReactMarkdown>{roadmapOutput}</ReactMarkdown>
            </div>
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 border-t border-white/10 pt-2 text-sm text-zinc-300">
          <p role="status" className="py-1">{aiUsage ? (aiUsage.enabled
            ? (lang === 'sq' ? `Përpjekje me AI sot: ${aiUsage.used} / ${aiUsage.limit}. Të mbetura: ${aiUsage.remaining}.` : `AI attempts today: ${aiUsage.used} / ${aiUsage.limit}. Remaining: ${aiUsage.remaining}.`)
            : (lang === 'sq' ? 'AI është i fikur për momentin. Mësimet janë të hapura.' : 'AI service is currently disabled. Lessons remain available.'))
            : (lang === 'sq' ? 'Gjendja e AI nuk dihet.' : 'AI usage status is unavailable.')}</p>
          <button disabled={usageBusy} className="min-h-11 underline disabled:opacity-50" onClick={refreshAiUsage}>{lang === 'sq' ? 'Rifresko gjendjen e AI' : 'Refresh AI usage'}</button>
          {usageBusy&&<button className="min-h-11 underline" onClick={()=>{usageActions.current?.cancel();setUsageBusy(false);setAiUsage(null);setUsageError('Stopped checking AI usage. Refresh to check again.');}}>{lang === 'sq' ? 'Ndalo kontrollin' : 'Stop checking AI usage'}</button>}
        </div>
        {usageError&&<p role="alert" className="text-sm text-amber-300">{usageError}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-4">
        {user?.is_contributor ? (
          <div className="lg:col-span-3 glass-panel rounded-3xl p-8 relative overflow-hidden flex flex-col md:flex-row items-center gap-6 border-amber-500/20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl" />
            <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center border border-amber-500/30 shrink-0">
              <Heart className="w-8 h-8 text-amber-400 fill-amber-400" />
            </div>
            <div className="relative z-10 flex-1 text-center md:text-left">
              <h3 className="text-2xl font-bold text-amber-400 mb-1">{t('dashboard.pro.title')}</h3>
              <p className="text-amber-400/80 text-sm leading-relaxed max-w-2xl">
                {t('dashboard.pro.desc')}
              </p>
            </div>
            <div className="px-6 py-2 rounded-full bg-amber-500 text-zinc-950 font-bold text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.3)]">
              {t('dashboard.active_member')}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-3 glass-panel rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-dashed border-2 border-white/10">
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-zinc-800 rounded-2xl flex items-center justify-center shrink-0">
                <Heart className="w-8 h-8 text-zinc-500" />
              </div>
              <div className="text-left">
                <h3 className="text-xl font-bold mb-1">{t('dashboard.become_supporter')}</h3>
                <p className="text-zinc-400 text-sm">{t('dashboard.help_keep')}</p>
              </div>
            </div>
            <div className="w-full md:w-auto text-center">
              <button disabled={checkoutBusy||paymentChecking}
              onClick={handleContribute} className="w-full md:w-auto min-h-12 px-8 py-3 bg-white text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-all shadow-lg whitespace-nowrap">
                {t('dashboard.learn_more')}
              </button>
              <p className="mt-1 text-sm text-zinc-400"><Link to="/refunds" className="inline-block py-3 underline">{t('footer.refunds')}</Link></p>
            </div>
          </div>
        )}
      </div>

      {!dashboardError && <div className="text-center">{reloadButton}</div>}
    </div>
  );
}
