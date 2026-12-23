import {validSessionUser, type SessionUser} from './authSession';
export type DashboardSnapshot={user:SessionUser;progress:Record<string,boolean>;leaderboard:{name:string;completed_count:number}[]|null;warning:string|null};
export const DASHBOARD_ERROR='Saved dashboard data could not be verified. Previous confirmed progress is kept. Reload dashboard data to try again.';
const LEADERBOARD_TIMEOUT_MS = 4000;
const DASHBOARD_TIMEOUT_MS = 15_000;

async function readLeaderboard(request: typeof fetch, controller: AbortController, timeoutMs: number): Promise<unknown> {
  const {signal} = controller;
  if (signal.aborted) return null;

  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const cancelled = new Promise<null>(resolve => {
    signal.addEventListener('abort', () => resolve(null), {once:true});
  });

  try {
    const ranking = async () => {
      const response = await request('/api/leaderboard', {signal});
      if (!response.ok || signal.aborted) return null;
      return response.json();
    };
    return await Promise.race([ranking(), cancelled]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function readDashboard(
  request: typeof fetch,
  moduleIds: string[],
  signal: AbortSignal,
  check: () => void,
  leaderboardTimeoutMs = LEADERBOARD_TIMEOUT_MS,
): Promise<DashboardSnapshot> {
  check();
  const me = await request('/api/auth/me', {signal});
  check();
  if (!me.ok) throw Error(DASHBOARD_ERROR);
  const identity = await me.json();
  check();
  if (!validSessionUser(identity?.user)) throw Error(DASHBOARD_ERROR);

  const leaderboard = new AbortController();
  const cancelLeaderboard = () => leaderboard.abort();
  if (signal.aborted) cancelLeaderboard();
  else signal.addEventListener('abort', cancelLeaderboard, {once:true});

  try {
    const progressRequest = request('/api/progress', {signal});
    const rankingRequest = readLeaderboard(request, leaderboard, leaderboardTimeoutMs);
    const progressResponse = await progressRequest;
    check();
    if (!progressResponse.ok) throw Error(DASHBOARD_ERROR);
    const data = await progressResponse.json();
    check();

    const ids = new Set(moduleIds);
    const seen = new Set<string>();
    const progress: Record<string, boolean> = {};
    if (!Array.isArray(data?.progress) || data.progress.length > ids.size) throw Error(DASHBOARD_ERROR);
    for (const record of data.progress) {
      if (!record || typeof record.module_id !== 'string' || !ids.has(record.module_id)
        || seen.has(record.module_id) || ![0, 1, false, true].includes(record.completed)) {
        throw Error(DASHBOARD_ERROR);
      }
      seen.add(record.module_id);
      progress[record.module_id] = record.completed === 1 || record.completed === true;
    }

    const ranking = await rankingRequest;
    check();
    const rows = ranking && typeof ranking === 'object' && 'leaderboard' in ranking ? ranking.leaderboard : null;
    const valid = Array.isArray(rows) && rows.length <= 100 && rows.every(row => row && typeof row.name === 'string'
      && row.name.length <= 500 && Number.isSafeInteger(row.completed_count) && row.completed_count >= 0);
    return {
      user: identity.user,
      progress,
      leaderboard: valid ? rows : null,
      warning: valid ? null : 'Leaderboard is unavailable. Confirmed learning progress is still shown.',
    };
  } finally {
    cancelLeaderboard();
    signal.removeEventListener('abort', cancelLeaderboard);
  }
}
export function createDashboardLoader(
  request: typeof fetch,
  ids: string[],
  publish: (snapshot: DashboardSnapshot) => void,
  fail: (message: string) => void,
  busy: (value: boolean) => void,
  timeoutMs = DASHBOARD_TIMEOUT_MS,
) {
  let owner: AbortController | null = null;
  return {
    cancel() {
      const old = owner;
      owner = null;
      old?.abort();
    },
    async load() {
      if (owner) return false;
      const controller = new AbortController();
      const {signal} = controller;
      owner = controller;
      const check = () => {
        if (owner !== controller || signal.aborted) throw Error(DASHBOARD_ERROR);
      };
      let interrupt: () => void;
      const interrupted = new Promise<never>((_, reject) => {
        interrupt = () => reject(Error(DASHBOARD_ERROR));
        signal.addEventListener('abort', interrupt, {once:true});
      });
      const deadline = setTimeout(() => controller.abort(), timeoutMs);
      try {
        busy(true);
        const snapshot = await Promise.race([readDashboard(request, ids, signal, check), interrupted]);
        check();
        publish(snapshot);
        return true;
      } catch {
        if (owner === controller) fail(DASHBOARD_ERROR);
        return false;
      } finally {
        clearTimeout(deadline);
        signal.removeEventListener('abort', interrupt!);
        if (owner === controller) {
          owner = null;
          controller.abort();
          busy(false);
        }
      }
    },
  };
}
