import { useEffect, useLayoutEffect, useState, useRef } from 'react';
import { CheckCircle2, XCircle, Clock, Github, ExternalLink, Loader2, Search, Sparkles } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function AdminDashboard() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [reviewError,setReviewError]=useState<string|null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAutoGrading, setIsAutoGrading] = useState<number | null>(null);

  const alive=useRef(true),reviewBusy=useRef(false),reviewView=useRef<object|null>(null);
  const [isReviewSaving,setIsReviewSaving]=useState(false);
  const [waiting,setWaiting]=useState(0);
  const aiAttempt=useRef<AbortController|null>(null);
  const cancelAiDraft=()=>{aiAttempt.current?.abort();aiAttempt.current=null;if(alive.current)setIsAutoGrading(null);};
  const renderedReview={};
  // Recorded on commit, not during render: a discarded render must not make the visible buttons and note field stale.
  useLayoutEffect(()=>{reviewView.current=renderedReview;});
  const ownsReviewView=()=>alive.current&&reviewView.current===renderedReview;
  useEffect(() => {
    alive.current=true;void fetchSubmissions();
    return()=>{alive.current=false;reviewView.current=null;aiAttempt.current?.abort();aiAttempt.current=null;};
  }, []);

  const fetchSubmissions = async () => {
    if(!alive.current)return;
    cancelAiDraft();
    try {
      const res = await apiFetch('/api/admin/submissions');
      if (res.ok) {
        const data = await res.json();
        if(alive.current){setSubmissions(data.submissions);setWaiting(data.waiting??0);}
      }
    } catch (err) {
      console.error(err);
    } finally {
      if(alive.current)setLoading(false);
    }
  };

  const handleAiAutoGrade = async (sub: any) => {
    if(!ownsReviewView()||reviewBusy.current||aiAttempt.current||reviewingId!==sub.id)return;
    reviewView.current=null;
    const attempt=new AbortController();aiAttempt.current=attempt;
    const ownsAttempt=()=>alive.current&&aiAttempt.current===attempt&&!attempt.signal.aborted;
    setIsAutoGrading(sub.id);setReviewError(null);
    try {
      const res = await apiFetch('/api/ai/review-submission', {
        method: 'POST', signal:attempt.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleTitle: sub.module_id,
          explanation: sub.explanation,
          terminalOutput: sub.terminal_output || '',
          githubUrl: sub.github_url
        })
      });
      if(!ownsAttempt())return;
      if(!res.ok)throw new Error('Draft unavailable');
      const data = await res.json();
      if(!ownsAttempt())return;
      const review=data?.review;
      if(!review||typeof review.score!=='number'||!Number.isFinite(review.score)||review.score<0||review.score>100||!['approved','needs_revision'].includes(review.status)||typeof review.feedback!=='string'||!review.feedback.trim())throw new Error('Invalid draft');
      const draft=`[AI Score: ${review.score}/100 - ${review.status}]\n${review.feedback}`;
      if(draft.length>10000)throw new Error('Draft too long');
      setFeedback(draft);
    } catch {
      if(ownsAttempt())setReviewError('AI draft was not completed. Your note is retained. Retry Auto-Draft Feedback with AI when ready.');
    } finally {
      if(ownsAttempt()){aiAttempt.current=null;setIsAutoGrading(null);}
    }
  };

  const handleReview = async (id: number, status: 'approved' | 'rejected') => {
    if(!ownsReviewView()||reviewBusy.current||reviewingId!==id||aiAttempt.current||isAutoGrading!==null)return;
    reviewView.current=null;reviewBusy.current=true;setIsReviewSaving(true);
    setReviewError(null);
    try {
      const res = await apiFetch(`/api/admin/submissions/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, admin_feedback: feedback })
      });
      if(!alive.current)return;
      if (res.ok) {
        setReviewingId(null);
        setFeedback('');
        void fetchSubmissions();
      }else{setReviewError(res.status===409?'A newer submission exists. Your note is retained. Reload saved submissions and review the latest revision.':'Review save was not confirmed. Your note is retained. Reload saved submissions before retrying.');}
    } catch {
      if(!alive.current)return;
      setReviewError('Review save was not confirmed. Your note is retained. Reload saved submissions before retrying.');
    } finally {reviewBusy.current=false;if(alive.current)setIsReviewSaving(false);}
  };

  const filteredSubmissions = submissions.filter(s => 
    s.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.module_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-5 sm:py-8">
      {reviewError&&<div role="alert" className="border border-amber-500 p-4 mb-6 text-amber-200"><p>{reviewError}</p><button type="button" className="min-h-[48px] underline" onClick={()=>void fetchSubmissions()}>Reload saved submissions</button></div>}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Instructor Dashboard</h1>
          <p className="text-zinc-400 text-sm">Review student projects · <a href="/diagnostics" className="inline-block py-3 underline">System status</a></p>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input 
            type="text" 
            aria-label="Search student or module" placeholder="Search student or module..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 min-h-11 text-sm text-white focus:border-emerald-500 outline-none"
          />
        </div>
      </div>

      {waiting>submissions.length&&<p className="text-sm text-zinc-400 mb-6">{waiting} projects are waiting for review. The newest {submissions.length} are shown and searched; the next ones appear as you review these.</p>}

      <div className="grid grid-cols-1 gap-6">
        {filteredSubmissions.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl">
            <Clock className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <p className="text-zinc-400">No submissions found matching your criteria.</p>
          </div>
        ) : (
          filteredSubmissions.map((sub) => (
            <div key={sub.id} className="glass-panel rounded-3xl overflow-hidden border-zinc-800">
              <div className="p-4 sm:p-6 md:p-8">
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold border border-emerald-500/20">
                      {sub.user_name[0]}
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg">{sub.user_name}</h3>
                      <p className="text-zinc-500 text-xs font-mono">{sub.user_email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${
                      sub.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      sub.status === 'rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                      'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {sub.status}
                    </div>
                    <div className="px-3 py-1 bg-zinc-800 rounded-full text-xs text-zinc-400 border border-white/5 uppercase tracking-widest">
                      {sub.module_id}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 mb-6 sm:mb-8">
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs uppercase tracking-wider text-zinc-400 block mb-1">GitHub Repository</label>
                      <a href={sub.github_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 min-h-11 text-emerald-400 hover:text-emerald-300 transition-colors text-sm break-all font-mono">
                        <ExternalLink className="w-3 h-3 shrink-0" /> {sub.github_url}
                      </a>
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-wider text-zinc-400 block mb-1">Student Explanation</label>
                      <p className="text-zinc-300 text-sm italic">"{sub.explanation}"</p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs uppercase tracking-wider text-zinc-400 block mb-2">Terminal History Excerpt</label>
                    <div className="bg-zinc-950 rounded-xl p-4 border border-white/5 font-mono text-xs text-emerald-400/80 max-h-32 overflow-y-auto custom-scrollbar">
                      <pre className="whitespace-pre-wrap">{sub.terminal_output || "No terminal session recorded."}</pre>
                    </div>
                  </div>
                </div>

                {sub.status === 'submitted' && reviewingId !== sub.id && (
                  <button 
                    disabled={isReviewSaving}
                    onClick={() => {if(ownsReviewView()&&!reviewBusy.current){reviewView.current=null;cancelAiDraft();setReviewingId(sub.id);}}}
                    className="w-full sm:w-auto min-h-11 px-6 py-2.5 bg-white text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-all text-sm"
                  >
                    Start Reviewing
                  </button>
                )}

                {reviewingId === sub.id && (
                  <div className="bg-zinc-900/50 rounded-2xl p-4 sm:p-6 border border-white/5 animate-in fade-in slide-in-from-top-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <label className="text-xs uppercase tracking-wider text-zinc-400 block font-bold">Internal Review Note / Student Feedback</label>
                      <button
                        type="button"
                        onClick={() => handleAiAutoGrade(sub)}
                        disabled={isReviewSaving||isAutoGrading === sub.id}
                        className="min-h-11 justify-center px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isAutoGrading === sub.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>Auto-Draft Feedback with AI</span>
                      </button>
                    </div>
                    <textarea aria-label="Student feedback"
                      value={feedback}
                      disabled={isReviewSaving}
                      onChange={e => {if(!ownsReviewView()||reviewBusy.current)return;reviewView.current=null;cancelAiDraft();setFeedback(e.target.value);}}
                      placeholder="Great job on the configuration. Consider using environment variables next time..."
                      className="w-full bg-zinc-950 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-emerald-500 outline-none mb-4 min-h-[120px]"
                    />
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button 
                        disabled={isReviewSaving||isAutoGrading!==null}
                        onClick={() => handleReview(sub.id, 'approved')}
                        className="sm:flex-1 min-h-12 px-3 py-2.5 bg-emerald-500 text-zinc-950 font-bold rounded-xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve & Unlock Next
                      </button>
                      <button 
                        disabled={isReviewSaving||isAutoGrading!==null}
                        onClick={() => handleReview(sub.id, 'rejected')}
                        className="sm:flex-1 min-h-12 px-3 py-2.5 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-all flex items-center justify-center gap-2"
                      >
                        <XCircle className="w-4 h-4" /> Reject & Request Cleanup
                      </button>
                      <button 
                        disabled={isReviewSaving}
                        onClick={() => {if(ownsReviewView()&&!reviewBusy.current){reviewView.current=null;cancelAiDraft();setReviewingId(null);}}}
                        className="min-h-12 px-6 py-2.5 bg-zinc-800 text-zinc-400 font-bold rounded-xl hover:bg-zinc-700 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {sub.status !== 'submitted' && sub.admin_feedback && (
                  <div className="bg-zinc-900/30 rounded-2xl p-6 border border-white/5">
                    <label className="text-xs uppercase tracking-wider text-zinc-400 block mb-2 font-bold">Stored Instructor Review</label>
                    <p className="text-zinc-400 text-sm italic">"{sub.admin_feedback}"</p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
