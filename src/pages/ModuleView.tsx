import { useEffect, useLayoutEffect, useState, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CURRICULUM } from '../constants';
import { LESSONS, type LessonContent } from '../data/lessons';
import { ArrowLeft, CheckCircle2, Circle, Send, Sparkles, Loader2, PlayCircle, Hexagon, Terminal as TerminalIcon, AlertCircle, Plus, Trash2, MessageSquare, History, X, HelpCircle, Check, Award, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';
import { useLanguage } from '../contexts/LanguageContext';
import Terminal from '../components/Terminal';
import LessonPanel from '../components/LessonPanel';
import { apiFetch } from '../services/api';
import {useModuleDraftVault} from '../contexts/ModuleDraftContext';
import {hasModuleDraft,emptyModuleDraft} from '../services/moduleDrafts';
import {createChatLifecycle} from '../services/chatLifecycle';
import {createModuleAiSlot,quizReceipt,reviewReceipt} from '../services/moduleAi';
import {createLearningController} from '../services/learningLifecycle';

export default function ModuleView() {
  const {id} = useParams();
  return <ModuleContent key={id}/>;
}

function ModuleContent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const draftVault=useModuleDraftVault();
  const draftLease=useMemo(()=>draftVault?.open(id!)??null,[draftVault,id]);
  const [draftCandidate,setDraftCandidate]=useState(()=>draftLease?.read()??null);
  const currentDraftCandidate=useRef(draftCandidate);
  const [outputCopied,setOutputCopied]=useState(false);
  const [draftWarning,setDraftWarning]=useState<string|null>(null);
  const [module, setModule] = useState<any>(null);
  const [learningReady,setLearningReady]=useState(false);
  const [learningError,setLearningError]=useState<string|null>(null);
  const [progressSaving,setProgressSaving]=useState(false);
  const [learningLoading,setLearningLoading]=useState(false);
  const submissionAttempt=useRef<{payload:string;id:string}|null>(null);
  const [completed, setCompleted] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const rewardInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const { lang, t } = useLanguage();
  
  // Chat state
  const [messages, setMessages] = useState<{role: 'user'|'assistant', content: string}[]>([]);
  const [input, setInput] = useState('');
  const [aiError,setAiError]=useState<string|null>(null);
  const [chatReady,setChatReady]=useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [terminalOutput, setTerminalOutput] = useState('');
  const moduleLessons = useMemo(() => Object.values(LESSONS).filter(l => l.moduleId === id), [id]);
  const [activeLesson, setActiveLesson] = useState<LessonContent | null>(null);

  // Expanded chat sessions state
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // Lab Submission state
  const [githubUrl, setGithubUrl] = useState('');
  const [explanation, setExplanation] = useState('');
  const [isSubmittingSub, setIsSubmittingSub] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<any>(null);

  // AI Features state
  const [auditError,setAuditError]=useState<string|null>(null);
  const [quizError,setQuizError]=useState<string|null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [aiAuditResult, setAiAuditResult] = useState<any>(null);

  const [showQuizModal, setShowQuizModal] = useState(false);
  const quizDialog = useRef<HTMLDialogElement>(null);
  const quizTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const dialog = quizDialog.current;
    if (!showQuizModal || !dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [showQuizModal]);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(()=>{draftLease?.activate();return()=>draftLease?.release();},[draftLease]);
  useEffect(()=>{
    if(draftCandidate||!draftLease)return;
    const ok=draftLease.write({githubUrl,explanation,terminalOutput,question:input,attempt:submissionAttempt.current});
    setDraftWarning(ok?null:'Draft recovery is unavailable for these inputs. Keep this page open and copy your work before leaving.');
  },[draftLease,draftCandidate,githubUrl,explanation,terminalOutput,input,isSubmittingSub]);
  const hasUnsavedDraft=!!draftCandidate||hasModuleDraft({githubUrl,explanation,terminalOutput,question:input,attempt:null});
  useEffect(()=>{
    if(!hasUnsavedDraft)return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
    window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
  },[hasUnsavedDraft]);
  const ownsVisit=()=>!!draftLease?.isActive();
  const canWriteDraft=()=>ownsVisit()&&!draftCandidate&&currentDraftCandidate.current===null;
  const restoreDraft=()=>{if(!draftCandidate||currentDraftCandidate.current!==draftCandidate||!draftLease?.isActive())return;currentDraftCandidate.current=null;setGithubUrl(draftCandidate.githubUrl);setExplanation(draftCandidate.explanation);setTerminalOutput(draftCandidate.terminalOutput);setInput(draftCandidate.question);submissionAttempt.current=draftCandidate.attempt;setDraftCandidate(null);};
  const discardDraft=()=>{if(!draftCandidate||currentDraftCandidate.current!==draftCandidate||!draftLease?.isActive())return;if(!draftLease.clear()){setDraftWarning('Draft could not be cleared in this account session.');return;}currentDraftCandidate.current=null;setDraftCandidate(null);setDraftWarning(null);};

  const renderedProgressButton = {};
  const currentProgressButton = useRef<object | null>(null);
  // Completion needs an approved project submission; the server enforces the same rule.
  const needsApproval = !completed && submissionStatus?.status !== 'approved';
  const progressDisabled = !!draftCandidate || !learningReady || learningLoading || progressSaving || isSubmittingSub;

  const learning = useMemo(() => createLearningController(id!, apiFetch, {
    busy: kind => {
      if (kind) currentProgressButton.current = null;
      setLearningLoading(kind === 'load');
      setProgressSaving(kind === 'progress');
      setIsSubmittingSub(kind === 'submission');
    },
    ready: setLearningReady,
    error: setLearningError,
    snapshot: saved => {
      currentProgressButton.current = null;
      setCompleted(saved.completed);
      setSubmissionStatus(saved.submission);
    },
    progress: value => {setCompleted(value);if(value)triggerReward();},
    submission: value => {setSubmissionStatus(value);submissionAttempt.current=null;setGithubUrl('');setExplanation('');setTerminalOutput('');},
  }), [id]);
  const reloadLearning = () => {if(ownsVisit())return learning.reload();};

  const auditContext=useRef(''),quizContext=useRef(''),submissionContext=useRef('');
  const revisionView=useRef<object|null>(null),renderedRevisionView={};
  const currentSubmission=useRef(submissionStatus);
  type DraftInput='github'|'explanation'|'question';
  const inputOwners=useRef<Record<DraftInput,object|null>>({github:null,explanation:null,question:null});
  const renderedInputs={github:{},explanation:{},question:{}};
  const changeDraftInput=(field:DraftInput,value:string)=>{
    if(!canWriteDraft()||inputOwners.current[field]!==renderedInputs[field])return;
    if(field==='question'?(isTyping||!chatReady):(isSubmittingSub||progressSaving))return;
    inputOwners.current[field]=null;
    if(field==='github')setGithubUrl(value);else if(field==='explanation')setExplanation(value);else setInput(value);
  };
  const renderedSubmissionContext=JSON.stringify([githubUrl,explanation,terminalOutput]);
  const renderedAuditContext=JSON.stringify([id,lang,githubUrl,explanation,terminalOutput]);
  const renderedQuizContext=JSON.stringify([id,lang,activeLesson?.title[lang]]);
  const auditTool=useMemo(()=>createModuleAiSlot(apiFetch,()=>auditContext.current,reviewReceipt,{busy:setIsAuditing,error:setAuditError,result:setAiAuditResult},'AI pre-review was not confirmed. Your draft is kept. Retry explicitly; this is not instructor approval.'),[id]);
  const quizTool=useMemo(()=>createModuleAiSlot(apiFetch,()=>quizContext.current,quizReceipt,{busy:setIsQuizLoading,error:setQuizError,result:setQuizQuestions},'Quiz could not be loaded. Retry explicitly or close the quiz.'),[id]);
  useEffect(()=>{auditTool.cancel();setIsAuditing(false);setAiAuditResult(null);setAuditError(null);return ()=>auditTool.cancel();},[auditTool,explanation,githubUrl,terminalOutput,lang]);
  useEffect(()=>{quizTool.cancel();setIsQuizLoading(false);setQuizQuestions([]);setQuizError(null);setSelectedAnswers({});setQuizSubmitted(false);return ()=>quizTool.cancel();},[quizTool,lang,activeLesson]);
  const handleRunAiAudit = () => {
    if(!canWriteDraft()||auditContext.current!==renderedAuditContext)return;
    if (!explanation.trim()) {setAuditError('Enter an explanation before requesting AI pre-review.');return;}
    return auditTool.run('/api/ai/review-submission',{moduleTitle:module ? module.title[lang] : id,explanation,terminalOutput,githubUrl});
  };
  const renderedQuizView=useMemo(()=>({open:showQuizModal,loading:isQuizLoading,questions:quizQuestions,answers:selectedAnswers,submitted:quizSubmitted,error:quizError,context:renderedQuizContext}),[showQuizModal,isQuizLoading,quizQuestions,selectedAnswers,quizSubmitted,quizError,renderedQuizContext]);
  const currentQuizView=useRef<typeof renderedQuizView|null>(renderedQuizView);
  // Handlers act only when they belong to the view on screen. Record that view on commit, not during
  // render: React can render and discard, which would leave every handler on screen looking stale.
  useLayoutEffect(()=>{
    currentDraftCandidate.current=draftCandidate;
    currentProgressButton.current=renderedProgressButton;
    revisionView.current=renderedRevisionView;
    currentSubmission.current=submissionStatus;
    inputOwners.current={...renderedInputs};
    submissionContext.current=renderedSubmissionContext;
    auditContext.current=renderedAuditContext;
    quizContext.current=renderedQuizContext;
    currentQuizView.current=renderedQuizView;
  });
  const ownsQuizContext=()=>canWriteDraft()&&currentQuizView.current===renderedQuizView&&quizContext.current===renderedQuizView.context;
  const ownsQuizView=()=>renderedQuizView.open&&ownsQuizContext();
  const requestQuiz=()=>quizTool.run('/api/ai/quiz',{moduleTitle:module ? module.title[lang] : id,topic:activeLesson ? activeLesson.title[lang] : id,language:lang});
  const handleOpenQuiz=()=>{
    if(renderedQuizView.open||!ownsQuizContext())return;
    currentQuizView.current=null;
    setShowQuizModal(true);setQuizSubmitted(false);setSelectedAnswers({});
    if(!renderedQuizView.questions.length)return requestQuiz();
  };
  const retryQuiz=()=>{
    if(!ownsQuizView()||renderedQuizView.loading||!renderedQuizView.error)return;
    currentQuizView.current=null;
    return requestQuiz();
  };
  const closeQuiz = () => {
    if(!ownsQuizView())return;
    currentQuizView.current=null;
    quizTool.cancel();
    setIsQuizLoading(false);
    setShowQuizModal(false);
    const dialog=quizDialog.current;
    if(dialog?.open)dialog.close();
    const trigger=quizTrigger.current;
    if(trigger?.isConnected&&!trigger.disabled)trigger.focus();
  };
  const chooseQuizAnswer=(index:number,answer:number)=>{
    if(!ownsQuizView()||renderedQuizView.loading||renderedQuizView.submitted)return;
    if(!renderedQuizView.questions[index]?.options[answer])return;
    currentQuizView.current=null;
    setSelectedAnswers(prev=>({...prev,[index]:answer}));
  };
  const submitQuiz=()=>{
    if(!ownsQuizView()||renderedQuizView.loading||renderedQuizView.submitted||!renderedQuizView.questions.length)return;
    if(renderedQuizView.questions.some((q,index)=>!Number.isInteger(renderedQuizView.answers[index])||!q.options[renderedQuizView.answers[index]]))return;
    currentQuizView.current=null;setQuizSubmitted(true);
  };

  const getDefaultGreeting = () => {
    const titleText = module ? module.title[lang] : '';
    return lang === 'sq' 
      ? `Mirësevjen! Unë jam mentori yt AI. Jam këtu për të të ndihmuar të zotërosh **${titleText}**. Çfarë pyetjeje ke për këtë modul?`
      : `Hello! I'm your AI mentor. I'm here to support you in mastering **${titleText}**. What can I help you clear up today?`;
  };

  const chat=useMemo(()=>createChatLifecycle(id!,apiFetch,{
    busy:setIsTyping,ready:setChatReady,error:setAiError,
    snapshot:saved=>{setSessions(saved.sessions);setSelectedSessionId(saved.sessionId);setMessages(saved.messages.length?saved.messages:[{role:'assistant',content:lang==='sq'?'Zgjidh një bisedë ose shkruaj një pyetje.':'Choose a conversation or enter a question.'}]);},
    answered:question=>setInput(current=>current.trim()===question?'':current),
  }),[id]);
  const reloadChat=()=>{if(ownsVisit())return chat.load();};
  const cancelChat=()=>{if(!ownsVisit())return;chat.cancel();setIsTyping(false);setChatReady(false);setAiError('Chat cancelled. Your question is kept. Reload saved chat before retrying; the server may already have saved the answer.');};
  useEffect(() => {
    const mod = CURRICULUM.find(m => m.id === id);
    if (!mod) {
      navigate('/dashboard');
      return;
    }
    setModule(mod);
    
    // Find structured lesson data
    const structured = Object.values(LESSONS).find(l => l.moduleId === id);

    setCompleted(false);setSubmissionStatus(null);setActiveLesson(structured || null);
    setGithubUrl('');setExplanation('');submissionAttempt.current=null;
    setTerminalOutput('');setAiAuditResult(null);setQuizQuestions([]);setShowQuizModal(false);
    setSelectedSessionId('');setSessions([]);setMessages([]);setAiError(null);
    void reloadLearning();
    void chat.load();
    return ()=>{chat.cancel();learning.cancel();if(rewardInterval.current)clearInterval(rewardInterval.current);};
  }, [id, navigate, learning, chat]);

  useEffect(() => {
    // Scroll the conversation only; scrollIntoView would drag the whole page down to the chat.
    const conversation = chatEndRef.current?.parentElement;
    conversation?.scrollTo({ top: conversation.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const triggerReward = () => {
    if(rewardInterval.current)clearInterval(rewardInterval.current);
    setShowReward(true);
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
    rewardInterval.current = interval;
  };

  const toggleComplete = () => {
    if (progressDisabled || !canWriteDraft() || currentProgressButton.current !== renderedProgressButton) return;
    currentProgressButton.current = null;
    return learning.progress(!completed);
  };

  const handleNewChat = () => {if(canWriteDraft())return chat.create(lang==='sq'?'Bisedë e Re':'New Chat');};
  const selectSession = (sessionId:string) => {if(canWriteDraft())return chat.select(sessionId);};
  const deleteSession = (sessionId:string,e:React.MouseEvent) => {
    e.stopPropagation();if(!canWriteDraft()||chat.pending()||!chatReady)return;
    if(confirm(lang==='sq'?'A jeni i sigurt që dëshironi ta fshini këtë bisedë?':'Are you sure you want to delete this chat session?'))void chat.remove(sessionId);
  };
  const sendMessage = (e:React.FormEvent) => {
    e.preventDefault();if(!canWriteDraft()||!input.trim())return;
    void chat.send(input.trim(),`The user is currently studying the module: ${module.title[lang]}. Description: ${module.description[lang]}. Lessons: ${module.lessons[lang].join(', ')}`);
  };

  const handleSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!canWriteDraft() || submissionContext.current!==renderedSubmissionContext || !learningReady || learningLoading || progressSaving || isSubmittingSub)return;
    const body={github_url:githubUrl,explanation,terminal_output:terminalOutput};
    const payload=JSON.stringify(body);
    if(submissionAttempt.current?.payload!==payload)submissionAttempt.current={payload,id:crypto.randomUUID()};
    await learning.submit({...body,request_id:submissionAttempt.current.id});
  };

  const goTo = (section: string) => document.getElementById(section)?.scrollIntoView({ block: 'start' });

  if (!module) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 pt-3 sm:pt-8 pb-8 sm:pb-12 flex flex-col gap-4 relative">
      {(draftCandidate||draftWarning)&&<section aria-label="Module draft recovery" className="border border-amber-400/50 rounded-xl p-4 text-sm">
        {draftCandidate&&<><p role="status">{lang==='sq'?'Ka një draft nga vizita juaj e mëparshme në këtë modul.':'A draft from your previous visit to this module is available.'}</p><button type="button" onClick={restoreDraft} className="underline min-h-11 pr-6">{lang==='sq'?'Rikthe draftin':'Restore module draft'}</button><button type="button" onClick={discardDraft} className="underline min-h-11">{lang==='sq'?'Fshi draftin e mëparshëm':'Discard previous module draft'}</button></>}
        {draftWarning&&<p role="alert">{draftWarning}</p>}
      </section>}
      {/* Stays in view, because saving starts far down the page. */}
      {(!learningReady||progressSaving||isSubmittingSub)&&<div className="sticky top-[calc(7.5rem+env(safe-area-inset-top))] sm:top-24 z-30 space-y-2 text-sm">
        {!learningReady && <div role={learningError ? "alert" : "status"} className="border border-amber-400/60 bg-zinc-900 px-4 py-2 rounded-xl"><p>{learningError || (lang==='sq'?'Po ngarkohet progresi i ruajtur...':'Loading saved learning...')}</p><button onClick={reloadLearning} disabled={learningLoading || progressSaving || isSubmittingSub} className="underline min-h-11 disabled:opacity-50">{lang==='sq'?'Ringarko progresin':'Reload saved learning'}</button></div>}
        {(progressSaving || isSubmittingSub) && <p role="status" className="border border-white/15 bg-zinc-900 px-4 py-3 rounded-xl">{progressSaving ? (lang==='sq'?'Po ruhet progresi...':'Saving progress...') : (lang==='sq'?'Po dorëzohet laboratori...':'Submitting lab...')} {lang==='sq'?'Prisni konfirmimin para se të dilni nga moduli.':'Wait for confirmation before leaving this module.'}</p>}
      </div>}

      {/* Futuristic Reward Modal */}
      {showReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-zinc-900 border border-emerald-500/30 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 max-w-md w-full shadow-[0_0_80px_rgba(16,185,129,0.2)] text-center animate-in fade-in zoom-in duration-500 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="relative z-10">
              <div className="w-24 h-24 mx-auto mb-8 relative flex items-center justify-center animate-[spin_10s_linear_infinite]">
                <Hexagon className="w-full h-full text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.8)]" strokeWidth={1} />
                <Sparkles className="absolute w-10 h-10 text-white animate-pulse" />
              </div>
              
              <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono mb-4 border border-emerald-500/20 tracking-widest">
                {t('reward.unlocked')}
              </div>
              
              <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">{module.title[lang]}</h2>
              <p className="text-zinc-300 mb-8 text-lg">
                {t('reward.token')}
              </p>
              
              <button
                onClick={() => setShowReward(false)}
                className="w-full py-4 bg-white text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                {t('reward.continue')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phones: jump between the parts of a long page. */}
      <div role="group" aria-label={t('module.sections')} className="lg:hidden sticky top-[calc(3.5rem+env(safe-area-inset-top))] sm:top-20 z-20 -mx-4 -mt-3 sm:mx-0 sm:mt-0 grid grid-cols-3 border-b sm:border border-white/10 sm:rounded-xl bg-zinc-950/95 backdrop-blur-xl px-2">
        {[['module-lessons', t('module.tab_lessons')], ['module-lab', t('module.tab_lab')], ['module-tutor', t('module.ai_tutor')]].map(([section, label]) => (
          <button key={section} type="button" onClick={() => goTo(section)} className="min-h-12 text-sm font-medium text-zinc-300 hover:text-emerald-400 focus-visible:outline focus-visible:outline-emerald-400">
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start gap-6">
      {/* Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Link to="/dashboard" className="inline-flex min-h-11 items-center gap-2 text-sm text-zinc-400 hover:text-white mb-1 sm:mb-4 w-fit group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {t('module.back')}
        </Link>
        
        <div className="sm:glass-panel sm:rounded-3xl sm:p-8 sm:mb-6 relative sm:overflow-clip">
          <div className="hidden sm:block absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 sm:gap-6 mb-5 sm:mb-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono mb-3 sm:mb-4 border border-emerald-500/20">
                  {lang === 'sq' ? 'Moduli' : 'Module'} {CURRICULUM.findIndex(m => m.id === module.id) + 1} / {CURRICULUM.length}
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold mb-2 sm:mb-3 tracking-tight">{module.title[lang]}</h1>
                <p className="text-zinc-400 text-base sm:text-lg leading-relaxed max-w-2xl">{module.description[lang]}</p>
              </div>
              <div className="flex flex-col gap-2 md:items-end shrink-0">
              <button 
                disabled={progressDisabled || needsApproval}
                title={needsApproval ? t('module.complete_hint') : undefined}
                  onClick={toggleComplete}
                className={`flex min-h-12 items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium disabled:opacity-60 transition-all duration-300 shadow-lg shrink-0 ${completed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-white/10 hover:border-white/20'}`}
              >
                {completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                {completed ? t('module.completed') : t('module.mark_complete')}
              </button>
              {needsApproval && <p className="text-sm sm:text-xs text-zinc-400 md:max-w-[16rem] md:text-right">{t('module.complete_hint')}</p>}
              </div>
            </div>

            <div className="space-y-6 sm:space-y-8">
              {/* Lessons */}
              <div id="module-lessons" className="scroll-mt-32">
                <h3 className="text-lg font-bold mb-4 tracking-tight">{t('module.lessons')}</h3>
                <LessonPanel lessons={moduleLessons} active={activeLesson} onSelect={setActiveLesson} lang={lang} />
              </div>

              <details className="group/principles rounded-2xl border border-white/10 bg-zinc-950/40 px-4 sm:px-6">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 text-sm font-semibold text-white [&::-webkit-details-marker]:hidden">
                  <Hexagon aria-hidden className="w-4 h-4 text-emerald-400" />
                  {lang === 'sq' ? 'Dy parime për çdo projekt' : 'Two principles for every project'}
                  <Plus aria-hidden className="ml-auto w-4 h-4 text-zinc-400 transition-transform group-open/principles:rotate-45" />
                </summary>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 text-sm">
                  <div>
                    <dt className="font-semibold text-emerald-400">{lang === 'sq' ? 'Izolimi' : 'Isolation'}</dt>
                    <dd className="text-zinc-300">{lang === 'sq' ? 'Përdorni kontejnerë që programi të ekzekutohet njësoj në mjediset Dev, Test dhe Prod.' : 'Use containers so that software runs the same way in Dev, Test and Prod.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-cyan-400">Zero Trust</dt>
                    <dd className="text-zinc-300">{lang === 'sq' ? 'Sekretet dhe çelësat e API-ve nuk dërgohen kurrë te shfletuesi.' : 'Secrets and API keys are never sent to the browser.'}</dd>
                  </div>
                </dl>
              </details>

              {/* Interactive Lab Section */}
              <div id="module-lab" className="scroll-mt-32">
                <div className="flex items-center gap-2 mb-4">
                  <TerminalIcon className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-lg font-bold text-white tracking-tight">{t('module.lab')}</h3>
                </div>

                {terminalOutput && (
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(terminalOutput).then(() => setOutputCopied(true), () => setOutputCopied(false))}
                    className="flex min-h-11 items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400"
                  >
                    {outputCopied && <Check className="w-4 h-4 text-emerald-400" />}
                    {outputCopied ? (lang === 'sq' ? 'U kopjua' : 'Copied') : (lang === 'sq' ? 'Kopjo rezultatin' : 'Copy output')}
                  </button>
                )}
                <div className="h-96 sm:h-auto sm:aspect-video flex flex-col mb-4">
                  <div className="flex-1 min-h-0">
                    <Terminal key={id}
                      onCommand={(cmd) => {
                        if(!canWriteDraft())return;
                        setOutputCopied(false);setTerminalOutput(prev => prev + `\n$ ${cmd}`); 
                      }} 
                      onOutput={(out) => {
                        if(!canWriteDraft())return;
                        setTerminalOutput(prev => prev + `\n${out}`);
                      }}
                    />
                  </div>
                </div>

                {/* Lab Practice & AI Quiz Header */}
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-950/40 p-4 rounded-xl border border-white/10">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-400" />
                    <span className="text-sm font-bold text-white">
                      {lang === 'sq' ? 'Testo njohuritë: sfida e modulit' : 'Test Your Skills: Module Challenge'}
                    </span>
                  </div>
                  <button
                    ref={quizTrigger}
                    onClick={handleOpenQuiz}
                    className="min-h-11 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-sm font-bold border border-emerald-500/30 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>{lang === 'sq' ? 'Provo kuizin me AI' : 'Take AI Practice Quiz'}</span>
                  </button>
                </div>

                {/* Submission Form */}
                <div className="rounded-2xl p-4 sm:p-6 border border-white/10 bg-zinc-950/40">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <h4 className="text-white font-bold flex items-center gap-2">
                      <Send className="w-4 h-4 text-emerald-400" />
                      {lang === 'sq' ? 'Dorëzimi i laboratorit' : 'Lab Submission'}
                    </h4>
                    {!submissionStatus && (
                      <button
                        type="button"
                        onClick={handleRunAiAudit}
                        disabled={isAuditing || !explanation.trim()}
                        className="min-h-11 px-3 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 cursor-pointer"
                      >
                        {isAuditing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>{lang === 'sq' ? 'Kontroll paraprak me AI' : 'Run AI Pre-Review Audit'}</span>
                      </button>
                    )}
                  </div>

                  {auditError && <p role="alert" className="mb-4 text-amber-300">{auditError}</p>}
                  {isAuditing && <p role="status">Waiting for AI pre-review. Changing the draft cancels this request.</p>}
                  {aiAuditResult && (
                    <div className="mb-4 p-4 rounded-xl bg-zinc-900 border border-cyan-500/30 text-xs space-y-2">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                          <Award className="w-4 h-4" />
                          {lang === 'sq' ? 'Vlerësimi Automatik i AI:' : 'AI Pre-Review Score (not instructor approval):'} {aiAuditResult.score}/100
                        </span>
                        <span className="uppercase text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                          {aiAuditResult.status}
                        </span>
                      </div>
                      <div className="prose prose-invert prose-xs max-w-none text-zinc-300">
                        <ReactMarkdown>{aiAuditResult.feedback}</ReactMarkdown>
                      </div>
                    </div>
                  )}
                  
                  {submissionStatus ? (
                    <div className={`p-4 rounded-xl border ${submissionStatus.status === 'approved' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : submissionStatus.status === 'rejected' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'}`}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold uppercase text-xs tracking-wider">{lang === 'sq' ? 'Gjendja' : 'Status'}: {lang === 'sq' ? ({ submitted: 'dorëzuar', approved: 'miratuar', rejected: 'kthyer për përmirësim' }[submissionStatus.status as string] ?? submissionStatus.status) : submissionStatus.status}</span>
                        <span className="text-xs">{new Date(submissionStatus.created_at).toLocaleDateString()}</span>
                      </div>
                      {submissionStatus.status==='rejected'&&<button type="button" disabled={!learningReady||learningLoading||progressSaving||isSubmittingSub||!!draftCandidate} onClick={()=>{if(!canWriteDraft()||!learningReady||learningLoading||progressSaving||isSubmittingSub||currentSubmission.current!==submissionStatus||revisionView.current!==renderedRevisionView)return;revisionView.current=null;currentSubmission.current=null;setSubmissionStatus(null);submissionAttempt.current=null;setDraftWarning('Previous submission remains saved. Review your revised work before submitting again. Reload restores the latest saved submission.');}} className="underline px-3 py-3">{lang === 'sq' ? 'Nis një dorëzim të ri' : 'Start a revised submission'}</button>}
                      {submissionStatus.admin_feedback && (
                        <div className="mt-3 pt-3 border-t border-white/5">
                          <p className="text-xs font-bold mb-1">{lang === 'sq' ? 'Mendimi i instruktorit:' : 'Instructor Feedback:'}</p>
                          <p className="text-sm italic text-zinc-300">"{submissionStatus.admin_feedback}"</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleSubmission} aria-label="Lab submission" aria-busy={isSubmittingSub} className="space-y-4">
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label htmlFor="lab-github-url" className="text-sm text-zinc-300 ml-1">{lang === 'sq' ? 'Adresa e depos në GitHub' : 'GitHub Repo URL'}</label>
                          <input 
                            type="url" id="lab-github-url" maxLength={2048} disabled={!!draftCandidate || isSubmittingSub || progressSaving}
                            value={githubUrl}
                            onChange={e => changeDraftInput('github',e.target.value)}
                            placeholder="https://github.com/..." 
                            className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-emerald-500 outline-none"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="lab-explanation" className="text-sm text-zinc-300 ml-1">{lang === 'sq' ? 'Shpjegoni punën tuaj' : 'Explain your work'}</label>
                          <textarea rows={3}
                            id="lab-explanation" maxLength={16000} disabled={!!draftCandidate || isSubmittingSub || progressSaving}
                            value={explanation}
                            onChange={e => changeDraftInput('explanation',e.target.value)}
                            placeholder={lang === 'sq' ? 'Përshkruani shkurt çfarë ndërtuat...' : 'Briefly describe what you built...'} 
                            className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-emerald-500 outline-none"
                            required
                          />
                        </div>
                      </div>
                      <button 
                        type="submit"
                        disabled={!!draftCandidate || !learningReady || isSubmittingSub || progressSaving}
                        className="w-full py-3 bg-emerald-500 text-zinc-950 font-bold rounded-xl hover:bg-emerald-400 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmittingSub ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
                        {lang === 'sq' ? 'Dorëzo për vlerësim' : 'Submit Lab for Review'}
                      </button>
                      <p className="text-sm text-zinc-400">{lang === 'sq' ? 'Teksti i padorëzuar fshihet kur e rifreskoni ose e mbyllni faqen.' : 'Text you have not submitted is lost when you reload or close the page.'}</p>
                    </form>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* AI Tutor & Chat History Container */}
      <div id="module-tutor" className={`scroll-mt-32 lg:scroll-mt-24 w-full ${showHistory ? 'lg:w-[560px]' : 'lg:w-[380px]'} h-[calc(100dvh-13rem)] min-h-[26rem] lg:h-[calc(100vh-8rem)] lg:sticky lg:top-24 flex flex-col md:flex-row glass-panel rounded-3xl overflow-hidden shrink-0 relative transition-all duration-300`}>
        {/* History Sidebar Panel */}
        {showHistory && (
          <div className="w-full md:w-[220px] bg-zinc-950/80 border-b md:border-b-0 md:border-r border-white/10 flex flex-col h-[200px] md:h-full relative z-10 select-none">
            {/* Sidebar Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-zinc-950/40">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">
                {t('module.chat_history')}
              </span>
              <button 
                onClick={handleNewChat}
                disabled={!chatReady || isTyping}
                className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 rounded-lg text-xs font-bold flex items-center gap-1 transition-all border border-emerald-500/20 hover:border-emerald-500/40"
              >
                <Plus className="w-3.5 h-3.5" /> {t('module.new_chat')}
              </button>
            </div>
            
            {/* List of Sessions */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
              {!chatReady && sessions.length===0 ? <p role="status">Saved chat is loading or unavailable. Use Reload saved chat to recover.</p> : sessions.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 text-xs">
                  {t('module.no_sessions')}
                </div>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.id}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer group transition-all text-xs font-medium ${selectedSessionId === s.id ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold' : 'bg-zinc-900/40 hover:bg-zinc-900 border-white/5 text-zinc-400 hover:text-white'}`}
                  >
                    <button type="button" disabled={!chatReady || isTyping} aria-pressed={selectedSessionId===s.id} onClick={()=>selectSession(s.id)} className="flex items-center gap-2 truncate pr-2 py-3 min-h-11 focus-visible:outline focus-visible:outline-emerald-400">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 text-emerald-400/70" />
                      <span className="truncate">{s.title || 'Bisedë'}</span>
                    </button>
                    <button
                      onClick={(e) => deleteSession(s.id, e)}
                      disabled={!chatReady || isTyping}
                      aria-label={`Delete conversation ${s.title}`} 
                      className="p-3 min-h-11 focus-visible:outline focus-visible:outline-red-400 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Main Active Chat Sidebar Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-emerald-500/10 to-transparent pointer-events-none" />
          
          <div className="p-3 sm:p-5 border-b border-white/10 bg-zinc-950/40 flex items-center justify-between relative z-10 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 flex items-center justify-center border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-bold text-white tracking-tight">{t('module.ai_tutor')}</h3>
                <p className="text-xs text-emerald-400/80 font-mono">{t('module.powered_by')}</p>
              </div>
            </div>

            <button
              onClick={() => setShowHistory(!showHistory)}
              aria-label={t('module.chat_history')} aria-expanded={showHistory}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all ${showHistory ? 'bg-emerald-500/25 text-emerald-400 border-emerald-500/30' : 'bg-zinc-900/60 border-white/10 text-zinc-400 hover:text-white hover:border-white/20'}`}
              title={t('module.chat_history')}
            >
              <History className="w-4.5 h-4.5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 sm:space-y-6 custom-scrollbar relative z-10">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] sm:max-w-[85%] break-words rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-[15px] sm:text-sm shadow-lg ${msg.role === 'user' ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-tr-sm' : 'bg-zinc-800/80 border border-white/10 text-zinc-200 rounded-tl-sm backdrop-blur-sm'}`}>
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-zinc-950 prose-pre:border prose-pre:border-white/10">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-zinc-800/80 border border-white/10 rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-3 backdrop-blur-sm shadow-lg">
                  <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                  <span className="text-xs font-mono text-zinc-400">{t('module.thinking')}</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-3 sm:p-4 border-t border-white/10 bg-zinc-950/40 relative z-10 backdrop-blur-md flex flex-col gap-2">
            {aiError && <p role="alert" className="border border-amber-500/60 px-3 py-2 rounded-xl text-sm">{aiError}</p>}
            <div className="flex flex-wrap items-center gap-x-4 text-xs text-zinc-400">
              <button type="button" onClick={reloadChat} disabled={isTyping} className="underline min-h-11 hover:text-white disabled:opacity-50">{lang==='sq'?'Ringarko bisedën':'Reload saved chat'}</button>
              {isTyping&&<><p role="status">{lang==='sq'?'Në pritje të përgjigjes...':'Waiting for chat confirmation...'}</p><button type="button" onClick={cancelChat} className="underline min-h-11 hover:text-white">{lang==='sq'?'Anulo pyetjen':'Cancel chat request'}</button></>}
            </div>
            {/* Quick Prompts */}
            <div className="-mx-3 px-3 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto custom-scrollbar pb-1">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    if(canWriteDraft()&&!isTyping&&chatReady)setInput(t(`prompt.${p}`));
                  }}
                  className="min-h-11 lg:min-h-9 whitespace-nowrap px-4 lg:px-3 bg-zinc-900 border border-white/10 rounded-full text-sm lg:text-xs text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/30 transition-colors"
                >
                  {t(`prompt.${p}`)}
                </button>
              ))}
            </div>

            <form onSubmit={sendMessage} className="relative group">
              <input
                type="text"
                value={input}
                onChange={e => changeDraftInput('question',e.target.value)}
                placeholder={t('module.ask')}
                className="w-full bg-zinc-900/80 border border-white/10 rounded-xl pl-4 sm:pl-5 pr-14 py-4 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-inner placeholder:text-zinc-500"
                disabled={!!draftCandidate || isTyping || !chatReady}
                aria-label="Question for AI mentor"
                maxLength={4000}
              />
              <button 
                type="submit"
                disabled={!!draftCandidate || !input.trim() || isTyping || !chatReady}
                aria-label="Send question"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-emerald-500 text-zinc-950 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-400 transition-all shadow-lg cursor-pointer"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      </div>

      {/* AI Quiz Modal */}
      {showQuizModal && (
        <dialog
          ref={quizDialog}
          aria-labelledby="module-quiz-title"
          onCancel={event => {
            event.preventDefault();
            closeQuiz();
          }}
          className="m-auto w-[calc(100%-2rem)] max-w-xl max-h-[90dvh] overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 text-white shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-md"
        >
          <div className="flex max-h-[90dvh] flex-col p-4 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 id="module-quiz-title" className="font-bold text-white text-base">
                  {lang === 'sq' ? 'AI Quiz Sfidues — ' : 'AI Practice Quiz — '}{module?.title[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeQuiz}
                aria-label="Close quiz and cancel pending request"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
              {isQuizLoading ? (
                <div role="status" className="py-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mx-auto" />
                  <p className="text-xs text-zinc-400 font-mono">
                    {lang === 'sq' ? 'Duke gjeneruar pyetjet e quiz-it me AI...' : 'Generating dynamic AI quiz questions...'}
                  </p>
                </div>
              ) : quizError ? (
                <div><p role="alert">{quizError}</p><button type="button" onClick={retryQuiz} className="underline px-4 py-3">Retry quiz</button></div>
              ) : (
                quizQuestions.map((q, idx) => (
                  <div key={idx} className="bg-zinc-950/60 p-4 rounded-xl border border-white/5 space-y-3">
                    <p className="text-sm font-semibold text-zinc-200">
                      {idx + 1}. {q.question}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt: string, optIdx: number) => {
                        const isSelected = selectedAnswers[idx] === optIdx;
                        const isCorrect = q.correctAnswer === optIdx;
                        let optionStyle = "bg-zinc-900 border-white/10 text-zinc-300 hover:border-emerald-500/30";

                        if (quizSubmitted) {
                          if (isCorrect) {
                            optionStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold";
                          } else if (isSelected && !isCorrect) {
                            optionStyle = "bg-red-500/20 border-red-500 text-red-300";
                          }
                        } else if (isSelected) {
                          optionStyle = "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold";
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={quizSubmitted}
                            aria-pressed={isSelected}
                            onClick={() => chooseQuizAnswer(idx,optIdx)}
                            className={`w-full text-left min-h-11 px-3.5 py-2.5 rounded-lg border text-sm transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isCorrect && <Check className="w-4 h-4 text-emerald-400" />}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <div className="mt-2 text-sm text-emerald-400/90 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20">
                        <strong>{lang === 'sq' ? 'Shpjegimi:' : 'Explanation:'}</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {!isQuizLoading && quizQuestions.length > 0 && (
              <div className="pt-4 border-t border-white/10 flex items-center justify-between mt-4">
                {quizSubmitted ? (
                  <div role="status" className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    <span>
                      {lang === 'sq' ? 'Rezultati:' : 'Your Score:'}{' '}
                      {Object.keys(selectedAnswers).filter(k => selectedAnswers[Number(k)] === quizQuestions[Number(k)].correctAnswer).length} / {quizQuestions.length}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-zinc-500">
                    {lang === 'sq' ? 'Përzgjidhni përgjigjet dhe klikoni dorëzo' : 'Select answers and submit to verify'}
                  </span>
                )}

                {!quizSubmitted ? (
                  <button
                    onClick={submitQuiz}
                    disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                    className="px-4 py-2 bg-emerald-500 text-zinc-950 font-bold rounded-xl text-xs hover:bg-emerald-400 disabled:opacity-40 transition-all cursor-pointer"
                  >
                    {lang === 'sq' ? 'Dorëzo Quiz-in' : 'Submit Quiz'}
                  </button>
                ) : (
                  <button
                    onClick={closeQuiz}
                    className="px-4 py-2 bg-zinc-800 text-white font-bold rounded-xl text-xs hover:bg-zinc-700 transition-all cursor-pointer"
                  >
                    {lang === 'sq' ? 'Mbyll' : 'Close'}
                  </button>
                )}
              </div>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
}
