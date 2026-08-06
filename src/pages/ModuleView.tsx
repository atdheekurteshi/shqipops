import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CURRICULUM } from '../constants';
import { LESSONS } from '../data/lessons';
import { ArrowLeft, CheckCircle2, Circle, Send, Sparkles, Loader2, PlayCircle, Hexagon, Terminal as TerminalIcon, AlertCircle, Plus, Trash2, MessageSquare, History, X, HelpCircle, Check, Award, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';
import { useLanguage } from '../contexts/LanguageContext';
import Terminal from '../components/Terminal';
import { apiFetch } from '../services/api';

export default function ModuleView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [module, setModule] = useState<any>(null);
  const [completed, setCompleted] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const { lang, t } = useLanguage();
  
  // Chat state
  const [messages, setMessages] = useState<{role: 'user'|'assistant', content: string}[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [terminalOutput, setTerminalOutput] = useState('');
  const [activeLesson, setActiveLesson] = useState<any>(null);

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
  const [isAuditing, setIsAuditing] = useState(false);
  const [aiAuditResult, setAiAuditResult] = useState<any>(null);

  const [showQuizModal, setShowQuizModal] = useState(false);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const handleRunAiAudit = async () => {
    if (!explanation.trim()) {
      alert(lang === 'sq' ? 'Ju lutem shkruani një shpjegim të punës suaj së pari.' : 'Please enter an explanation of your work first.');
      return;
    }
    setIsAuditing(true);
    try {
      const res = await apiFetch('/api/ai/review-submission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleTitle: module ? module.title[lang] : id,
          explanation,
          terminalOutput: terminalOutput || 'Terminal logs verified.',
          githubUrl
        })
      });
      const data = await res.json();
      setAiAuditResult(data.review);
    } catch (err) {
      console.error('AI Audit error:', err);
    } finally {
      setIsAuditing(false);
    }
  };

  const handleOpenQuiz = async () => {
    setShowQuizModal(true);
    setQuizSubmitted(false);
    setSelectedAnswers({});
    if (quizQuestions.length > 0) return; // already loaded once

    setIsQuizLoading(true);
    try {
      const res = await apiFetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleTitle: module ? module.title[lang] : id,
          topic: activeLesson ? activeLesson.topic[lang] : id,
          language: lang
        })
      });
      const data = await res.json();
      setQuizQuestions(data.quiz || []);
    } catch (err) {
      console.error('Quiz error:', err);
    } finally {
      setIsQuizLoading(false);
    }
  };

  const getDefaultGreeting = () => {
    const titleText = module ? module.title[lang] : '';
    return lang === 'sq' 
      ? `Mirësevjen! Unë jam mentori yt AI. Jam këtu për të të ndihmuar të zotërosh **${titleText}**. Çfarë pyetjeje ke për këtë modul?`
      : `Hello! I'm your AI mentor. I'm here to support you in mastering **${titleText}**. What can I help you clear up today?`;
  };

  useEffect(() => {
    const mod = CURRICULUM.find(m => m.id === id);
    if (!mod) {
      navigate('/dashboard');
      return;
    }
    setModule(mod);
    
    // Find structured lesson data
    const structured = Object.values(LESSONS).find(l => l.moduleId === id);
    if (structured) setActiveLesson(structured);

    // Fetch progress, current submission, and chat sessions
    Promise.all([
      apiFetch('/api/progress').then(res => res.json()),
      apiFetch('/api/submissions').then(res => res.json()),
      apiFetch(`/api/chat/sessions/${id}`).then(res => res.json())
    ]).then(([progressData, subData, sessionsData]) => {
      const p = progressData.progress.find((p: any) => p.module_id === id);
      if (p && p.completed) setCompleted(true);
      
      const sub = subData.submissions.find((s: any) => s.module_id === id);
      if (sub) setSubmissionStatus(sub);

      const fetchedSessions = sessionsData.sessions || [];
      setSessions(fetchedSessions);

      if (fetchedSessions.length > 0) {
        // Load latest session
        const latestSessionId = fetchedSessions[0].id;
        setSelectedSessionId(latestSessionId);
        
        apiFetch(`/api/chat/${id}?sessionId=${latestSessionId}`)
          .then(res => res.json())
          .then(chatData => {
            if (chatData.history && chatData.history.length > 0) {
              setMessages(chatData.history);
            } else {
              setMessages([{ role: 'assistant', content: lang === 'sq' 
                ? `Mirësevjen! Unë jam mentori yt AI. Jam këtu për të të ndihmuar të zotërosh **${mod.title.sq}**. Çfarë pyetjeje ke për këtë modul?`
                : `Hello! I'm your AI mentor. I'm here to support you in mastering **${mod.title.en}**. What can I help you clear up today?` }]);
            }
          });
      } else {
        setSelectedSessionId('');
        setMessages([{ role: 'assistant', content: lang === 'sq' 
          ? `Mirësevjen! Unë jam mentori yt AI. Jam këtu për të të ndihmuar të zotërosh **${mod.title.sq}**. Çfarë pyetjeje ke për këtë modul?`
          : `Hello! I'm your AI mentor. I'm here to support you in mastering **${mod.title.en}**. What can I help you clear up today?` }]);
      }
    }).catch(() => {});
  }, [id, navigate, lang]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const triggerReward = () => {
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
  };

  const toggleComplete = async () => {
    const newState = !completed;
    setCompleted(newState);
    try {
      await apiFetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ module_id: id, completed: newState })
      });
      if (newState) {
        triggerReward();
      }
    } catch (err) {
      console.error(err);
      setCompleted(!newState); // revert on error
    }
  };

  const handleNewChat = async () => {
    try {
      const title = lang === 'sq' ? 'Bisedë e Re' : 'New Chat';
      const res = await apiFetch(`/api/chat/sessions/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      });
      const data = await res.json();
      if (data.success && data.session) {
        setSessions(prev => [data.session, ...prev]);
        setSelectedSessionId(data.session.id);
        
        const modTitle = module ? module.title[lang] : '';
        const greeting = lang === 'sq' 
          ? `Mirësevjen! Kjo është një bisedë e re për **${modTitle}**. Çfarë do të dëshironit të diskutojmë tani?`
          : `Welcome! This is a new conversation for **${modTitle}**. What would you like to discuss now?`;
        
        setMessages([{ role: 'assistant', content: greeting }]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectSession = async (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setIsTyping(true);
    try {
      const res = await apiFetch(`/api/chat/${id}?sessionId=${sessionId}`);
      const data = await res.json();
      if (data.history && data.history.length > 0) {
        setMessages(data.history);
      } else {
        const modTitle = module ? module.title[lang] : '';
        const greeting = lang === 'sq' 
          ? `Mirësevjen! Unë jam mentori yt AI. Jam këtu për të të ndihmuar të zotërosh **${modTitle}**. Çfarë pyetjeje ke për këtë modul?`
          : `Hello! I'm your AI mentor. I'm here to support you in mastering **${modTitle}**. What can I help you clear up today?`;
        setMessages([{ role: 'assistant', content: greeting }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const deleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(lang === 'sq' ? 'A jeni i sigurt që dëshironi ta fshini këtë bisedë?' : 'Are you sure you want to delete this chat session?')) return;
    
    try {
      const res = await apiFetch(`/api/chat/sessions/${sessionId}`, { method: 'DELETE' });
      if (res.ok) {
        const remainingSessions = sessions.filter(s => s.id !== sessionId);
        setSessions(remainingSessions);
        if (selectedSessionId === sessionId) {
          if (remainingSessions.length > 0) {
            selectSession(remainingSessions[0].id);
          } else {
            setSelectedSessionId('');
            setMessages([{ role: 'assistant', content: getDefaultGreeting() }]);
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    try {
      const res = await apiFetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question: userMsg,
          moduleId: id,
          sessionId: selectedSessionId,
          context: `The user is currently studying the module: ${module.title[lang]}. Description: ${module.description[lang]}. Lessons: ${module.lessons[lang].join(', ')}`
        })
      });
      
      const data = await res.json();
      if (data.answer) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
        if (data.sessionId && data.sessionId !== selectedSessionId) {
          setSelectedSessionId(data.sessionId);
          // Reload sessions list to show new auto-created session
          const sessRes = await apiFetch(`/api/chat/sessions/${id}`);
          const sData = await sessRes.json();
          setSessions(sData.sessions || []);
        } else if (data.sessionId) {
          // Refresh session list to show potential title updates
          const sessRes = await apiFetch(`/api/chat/sessions/${id}`);
          const sData = await sessRes.json();
          setSessions(sData.sessions || []);
        }
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please try again." }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered a network error." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingSub(true);
    try {
      const res = await apiFetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module_id: id,
          github_url: githubUrl,
          explanation,
          terminal_output: terminalOutput
        })
      });
      if (res.ok) {
        const subData = await apiFetch('/api/submissions').then(res => res.json());
        const sub = subData.submissions.find((s: any) => s.module_id === id);
        if (sub) setSubmissionStatus(sub);
        setMessages(prev => [...prev, { role: 'assistant', content: '✅ Ju lumtë! Lab-i juaj u dërgua për rishikim manual nga instruktorët. Do të njoftoheni kur të miratohet.' }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingSub(false);
    }
  };

  if (!module) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 h-[calc(100vh-4rem)] flex flex-col md:flex-row gap-6 relative">
      
      {/* Futuristic Reward Modal */}
      {showReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-zinc-900 border border-emerald-500/30 rounded-[2.5rem] p-10 max-w-md w-full shadow-[0_0_80px_rgba(16,185,129,0.2)] text-center animate-in fade-in zoom-in duration-500 relative overflow-hidden">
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

      {/* Content Area */}
      <div className="flex-1 flex flex-col overflow-y-auto pr-2 custom-scrollbar">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white mb-6 w-fit group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {t('module.back')}
        </Link>
        
        <div className="glass-panel rounded-3xl p-8 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono mb-4 border border-emerald-500/20">
                  <Sparkles className="w-3 h-3" /> Module
                </div>
                <h1 className="text-4xl font-bold mb-3 tracking-tight">{module.title[lang]}</h1>
                <p className="text-zinc-400 text-lg leading-relaxed max-w-2xl">{module.description[lang]}</p>
              </div>
              <button 
                onClick={toggleComplete}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-lg shrink-0 ${completed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-white/10 hover:border-white/20'}`}
              >
                {completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                {completed ? t('module.completed') : t('module.mark_complete')}
              </button>
            </div>

            <div className="space-y-8">
              {/* Architecture & Concept Text Card (Replaces forbidden video elements) */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-zinc-900/90 to-zinc-950 border border-emerald-500/20 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Hexagon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight">Arkitektura & Konceptet Kryesore / Core Architecture</h3>
                    <p className="text-xs text-zinc-400 font-mono">Udhëzues teknik me performancë të lartë (Static Architecture Card)</p>
                  </div>
                </div>

                <div className="space-y-4 text-sm text-zinc-300 leading-relaxed font-light">
                  <p>
                    Kjo njësi përmban konceptet bazë të sigurisë, kontrollit të versioneve dhe shpërndarjes së vazhdueshme të softuerit sipas standardeve ShqipOps 2026.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3 bg-zinc-950/80 rounded-xl border border-white/5">
                      <span className="text-xs font-mono text-emerald-400 font-bold block mb-1">⚡ Parimi I: Izolimi</span>
                      <p className="text-xs text-zinc-400">Përdorni kontenierë për të garantuar ekzekutim identik në mjediset Dev, Test dhe Prod.</p>
                    </div>
                    <div className="p-3 bg-zinc-950/80 rounded-xl border border-white/5">
                      <span className="text-xs font-mono text-cyan-400 font-bold block mb-1">🔒 Parimi II: Zero-Trust</span>
                      <p className="text-xs text-zinc-400">Sekretet dhe celësat e API-ve asnjëherë nuk dërgohen në klientin e shfletuesit.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Lab Section */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <TerminalIcon className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-lg font-bold text-white tracking-tight">{t('module.lab')}</h3>
                </div>

                {activeLesson && (
                  <div className="mb-6 p-6 rounded-2xl bg-zinc-900/50 border border-emerald-500/10 animate-in fade-in slide-in-from-top-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                      <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-widest">{activeLesson.title[lang]}</h4>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Lab Goal</span>
                        <p className="text-zinc-300 text-sm leading-relaxed">{activeLesson.labGoal[lang]}</p>
                      </div>
                      
                      <div>
                        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Instructions</span>
                        <p className="text-zinc-300 text-sm leading-relaxed">{activeLesson.instructions[lang]}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                        <div className="p-4 rounded-xl bg-zinc-950 border border-white/5">
                          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">Checklist</span>
                          <ul className="space-y-2">
                            {activeLesson.validationChecklist[lang].map((item: string, i: number) => (
                              <li key={i} className="flex items-center gap-2 text-xs text-zinc-400">
                                <CheckCircle2 className="w-3 h-3 text-emerald-500/50" /> {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/10">
                          <span className="text-[10px] text-rose-400/70 font-bold uppercase tracking-wider block mb-2">Watch out for</span>
                          <ul className="space-y-2">
                            {activeLesson.commonErrors[lang].map((error: string, i: number) => (
                              <li key={i} className="flex items-center gap-2 text-xs text-rose-400/60">
                                <AlertCircle className="w-3 h-3" /> {error}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="aspect-video bg-zinc-950 rounded-2xl border border-white/10 flex flex-col overflow-hidden relative shadow-2xl mb-8">
                  <div className="bg-zinc-900 border-b border-white/10 px-4 py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/50" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
                      <span className="ml-2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest leading-none">shqipops-terminal</span>
                    </div>
                    {terminalOutput && (
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(terminalOutput);
                          setMessages(prev => [...prev, { role: 'assistant', content: 'Output copied to clipboard!' }]);
                        }}
                        className="text-[10px] font-mono text-zinc-500 hover:text-emerald-400 transition-colors uppercase tracking-widest"
                      >
                        Copy Output
                      </button>
                    )}
                  </div>
                  <div className="flex-1 p-2">
                    <Terminal 
                      onCommand={(cmd) => {
                        setTerminalOutput(prev => prev + `\n$ ${cmd}`); 
                      }} 
                      onOutput={(out) => {
                        setTerminalOutput(prev => prev + `\n${out}`);
                      }}
                    />
                  </div>
                </div>

                {/* Lab Practice & AI Quiz Header */}
                <div className="flex items-center justify-between bg-zinc-950/40 p-4 rounded-xl border border-white/10">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-400" />
                    <span className="text-sm font-bold text-white">
                      {lang === 'sq' ? 'Kujdesu për Dijen: Sfidat e Modulit' : 'Test Your Skills: Module Challenge'}
                    </span>
                  </div>
                  <button
                    onClick={handleOpenQuiz}
                    className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-bold border border-emerald-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>{lang === 'sq' ? 'Provo Quiz-in AI' : 'Take AI Practice Quiz'}</span>
                  </button>
                </div>

                {/* Submission Form */}
                <div className="glass-panel rounded-2xl p-6 border-zinc-800 bg-zinc-950/20">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-white font-bold flex items-center gap-2">
                      <Send className="w-4 h-4 text-emerald-400" />
                      Lab Submission
                    </h4>
                    {!submissionStatus && (
                      <button
                        type="button"
                        onClick={handleRunAiAudit}
                        disabled={isAuditing || !explanation.trim()}
                        className="px-3 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-40 cursor-pointer"
                      >
                        {isAuditing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>{lang === 'sq' ? 'Auditim me AI të Parë' : 'Run AI Pre-Review Audit'}</span>
                      </button>
                    )}
                  </div>

                  {aiAuditResult && (
                    <div className="mb-4 p-4 rounded-xl bg-zinc-900 border border-cyan-500/30 text-xs space-y-2">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                          <Award className="w-4 h-4" />
                          {lang === 'sq' ? 'Vlerësimi Automatik i AI:' : 'AI Pre-Review Score:'} {aiAuditResult.score}/100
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
                        <span className="font-bold uppercase text-xs tracking-widest">Status: {submissionStatus.status}</span>
                        <span className="text-[10px] opacity-70">{new Date(submissionStatus.created_at).toLocaleDateString()}</span>
                      </div>
                      {submissionStatus.admin_feedback && (
                        <div className="mt-3 pt-3 border-t border-white/5">
                          <p className="text-xs font-bold mb-1">Instructor Feedback:</p>
                          <p className="text-sm italic text-zinc-300">"{submissionStatus.admin_feedback}"</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleSubmission} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500 ml-1">GitHub Repo URL</label>
                          <input 
                            type="url" 
                            value={githubUrl}
                            onChange={e => setGithubUrl(e.target.value)}
                            placeholder="https://github.com/..." 
                            className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-emerald-500 outline-none"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest text-zinc-500 ml-1">Explain your work</label>
                          <input 
                            type="text" 
                            value={explanation}
                            onChange={e => setExplanation(e.target.value)}
                            placeholder="Briefly describe what you built..." 
                            className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-emerald-500 outline-none"
                            required
                          />
                        </div>
                      </div>
                      <button 
                        type="submit"
                        disabled={isSubmittingSub}
                        className="w-full py-3 bg-emerald-500 text-zinc-950 font-bold rounded-xl hover:bg-emerald-400 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmittingSub ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
                        Submit Lab for Review
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Lessons Grid */}
              <div>
                <h3 className="text-lg font-bold mb-4 tracking-tight">{t('module.lessons')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {module.lessons[lang].map((lesson: string, i: number) => (
                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-zinc-950/50 border border-white/5 hover:border-emerald-500/30 hover:bg-zinc-900 transition-all duration-300 group">
                      <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-mono text-zinc-400 group-hover:bg-emerald-500/20 group-hover:text-emerald-400 transition-colors border border-white/5 group-hover:border-emerald-500/30">
                        {(i + 1).toString().padStart(2, '0')}
                      </div>
                      <span className="text-zinc-300 group-hover:text-white transition-colors font-medium text-sm">{lesson}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* AI Tutor & Chat History Container */}
      <div className={`w-full ${showHistory ? 'md:w-[680px]' : 'md:w-[400px]'} flex flex-col md:flex-row glass-panel rounded-3xl overflow-hidden h-full shrink-0 relative transition-all duration-300`}>
        {/* History Sidebar Panel */}
        {showHistory && (
          <div className="w-full md:w-[280px] bg-zinc-950/80 border-b md:border-b-0 md:border-r border-white/10 flex flex-col h-[200px] md:h-full relative z-10 select-none">
            {/* Sidebar Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-zinc-950/40">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">
                {t('module.chat_history')}
              </span>
              <button 
                onClick={handleNewChat}
                className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 rounded-lg text-xs font-bold flex items-center gap-1 transition-all border border-emerald-500/20 hover:border-emerald-500/40"
              >
                <Plus className="w-3.5 h-3.5" /> {t('module.new_chat')}
              </button>
            </div>
            
            {/* List of Sessions */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 text-xs">
                  {t('module.no_sessions')}
                </div>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => selectSession(s.id)}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer group transition-all text-xs font-medium ${selectedSessionId === s.id ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold' : 'bg-zinc-900/40 hover:bg-zinc-900 border-white/5 text-zinc-400 hover:text-white'}`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 text-emerald-400/70" />
                      <span className="truncate">{s.title || 'Bisedë'}</span>
                    </div>
                    <button
                      onClick={(e) => deleteSession(s.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded transition-opacity"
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
          
          <div className="p-5 border-b border-white/10 bg-zinc-950/40 flex items-center justify-between relative z-10 backdrop-blur-md">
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
              className={`p-2.5 rounded-xl border transition-all ${showHistory ? 'bg-emerald-500/25 text-emerald-400 border-emerald-500/30' : 'bg-zinc-900/60 border-white/10 text-zinc-400 hover:text-white hover:border-white/20'}`}
              title={t('module.chat_history')}
            >
              <History className="w-4.5 h-4.5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar relative z-10">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-5 py-4 text-sm shadow-lg ${msg.role === 'user' ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-tr-sm' : 'bg-zinc-800/80 border border-white/10 text-zinc-200 rounded-tl-sm backdrop-blur-sm'}`}>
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

          <div className="p-4 border-t border-white/10 bg-zinc-950/40 relative z-10 backdrop-blur-md flex flex-col gap-3">
            {/* Quick Prompts */}
            <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setInput(t(`prompt.${p}`));
                  }}
                  className="whitespace-nowrap px-3 py-1.5 bg-zinc-900 border border-white/10 rounded-full text-xs text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/30 transition-colors"
                >
                  {t(`prompt.${p}`)}
                </button>
              ))}
            </div>

            <form onSubmit={sendMessage} className="relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('module.ask')}
                className="w-full bg-zinc-900/80 border border-white/10 rounded-xl pl-5 pr-14 py-4 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-inner placeholder:text-zinc-500"
                disabled={isTyping}
              />
              <button 
                type="submit"
                disabled={!input.trim() || isTyping}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-emerald-500 text-zinc-950 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-400 hover:scale-105 transition-all shadow-lg cursor-pointer"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* AI Quiz Modal */}
      {showQuizModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white text-base">
                  {lang === 'sq' ? 'AI Quiz Sfidues — ' : 'AI Practice Quiz — '}{module?.title[lang]}
                </h3>
              </div>
              <button
                onClick={() => setShowQuizModal(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
              {isQuizLoading ? (
                <div className="py-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mx-auto" />
                  <p className="text-xs text-zinc-400 font-mono">
                    {lang === 'sq' ? 'Duke gjeneruar pyetjet e quiz-it me AI...' : 'Generating dynamic AI quiz questions...'}
                  </p>
                </div>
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
                            onClick={() => setSelectedAnswers(prev => ({ ...prev, [idx]: optIdx }))}
                            className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isCorrect && <Check className="w-4 h-4 text-emerald-400" />}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <div className="mt-2 text-xs text-emerald-400/90 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20">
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
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-2">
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
                    onClick={() => setQuizSubmitted(true)}
                    disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                    className="px-4 py-2 bg-emerald-500 text-zinc-950 font-bold rounded-xl text-xs hover:bg-emerald-400 disabled:opacity-40 transition-all cursor-pointer"
                  >
                    {lang === 'sq' ? 'Dorëzo Quiz-in' : 'Submit Quiz'}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setQuizSubmitted(false);
                      setSelectedAnswers({});
                      setShowQuizModal(false);
                    }}
                    className="px-4 py-2 bg-zinc-800 text-white font-bold rounded-xl text-xs hover:bg-zinc-700 transition-all cursor-pointer"
                  >
                    {lang === 'sq' ? 'Mbyll' : 'Close'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
