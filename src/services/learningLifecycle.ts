import {readLearningState, writeLearning} from './learningState';

const LEARNING_DEADLINE_MS = 30_000;

type Busy = 'load' | 'progress' | 'submission' | null;
type Snapshot = Awaited<ReturnType<typeof readLearningState>>;
type Events = {
  busy: (kind: Busy) => void;
  ready: (value: boolean) => void;
  error: (message: string | null) => void;
  snapshot: (value: Snapshot) => void;
  progress: (completed: boolean) => void;
  submission: (value: any) => void;
};

// One controller belongs to one mounted module visit. A cancelled transport may
// still settle: ownership is checked after every await and before UI callbacks.
export function createLearningController(moduleId: string, request: typeof fetch, events: Events) {
  let owner: AbortController | null = null;
  let ready = false;
  async function run(kind: Exclude<Busy, null>, work: (signal: AbortSignal, check: () => void) => Promise<void>) {
    if (owner || (kind !== 'load' && !ready)) return false;
    const controller = new AbortController();
    owner = controller;
    const current = () => owner === controller && !controller.signal.aborted;
    const check = () => { if (!current()) throw new Error('Learning operation cancelled'); };
    events.busy(kind); events.error(null);
    if (kind === 'load') { ready = false; events.ready(false); }
    let timer: ReturnType<typeof setTimeout> | undefined;
    let onAbort = () => {};
    const interrupted = new Promise<never>((_, reject) => {
      onAbort = () => reject(new Error('Learning operation cancelled'));
      controller.signal.addEventListener('abort', onAbort, {once:true});
      timer = setTimeout(() => reject(new Error('Learning response deadline exceeded')), LEARNING_DEADLINE_MS);
    });
    try {
      await Promise.race([work(controller.signal, check), interrupted]);
      check();
      return true;
    } catch {
      if (current()) {
        ready = false; events.ready(false);
        events.error(kind === 'load'
          ? 'Saved learning could not be loaded. Your draft is kept. Reload saved learning before saving.'
          : `${kind === 'progress' ? 'Progress' : 'Submission'} save was not confirmed. Your draft is kept. Reload saved learning before retrying.`);
      }
      return false;
    } finally {
      clearTimeout(timer);
      controller.signal.removeEventListener('abort', onAbort);
      if (current()) { owner = null; controller.abort(); events.busy(null); }
    }
  }
  return {
    reload: () => run('load', async (signal, check) => {
      const saved = await readLearningState(moduleId, request, signal, check);
      check(); events.snapshot(saved); ready = true; events.ready(true);
    }),
    progress: (completed: boolean) => run('progress', async (signal, check) => {
      await writeLearning('/api/progress', {module_id: moduleId, completed}, request, signal, check);
      check(); events.progress(completed);
    }),
    submit: (body: {github_url: string; explanation: string; terminal_output: string; request_id: string}) => run('submission', async (signal, check) => {
      const payload = {...body, module_id: moduleId};
      const data = await writeLearning('/api/submissions', payload, request, signal, check);
      check();
      if (!data.submission || data.submission.module_id !== moduleId || !Number.isSafeInteger(data.submission.id) || data.submission.id < 1 || !['submitted', 'approved', 'rejected'].includes(data.submission.status)) throw new Error('Invalid submission receipt');
      if (data.submission.github_url !== payload.github_url || data.submission.explanation !== payload.explanation || data.submission.terminal_output !== payload.terminal_output) throw new Error('Submission receipt does not confirm submitted evidence');
      events.submission(data.submission);
    }),
    // Reusable after React's development effect replay. Old operations retain
    // their own aborted controller and cannot release a later load/save.
    cancel: () => { ready = false; const pending = owner; owner = null; pending?.abort(); },
  };
}
