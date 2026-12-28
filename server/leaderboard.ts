// Ranking everyone reads the whole progress table: under 1 ms for a few hundred learners, about 0.2 seconds for
// a million. The result is therefore reused for 1000 times as long as it took, which keeps the work near 0.1% of
// the server's time at any size. With few learners it is always fresh.
export function createLeaderboard(db: any, now: () => number = () => performance.now()) {
  let rows: unknown[] | null = null, freshUntil = 0;
  return {
    top() {
      const started = now();
      if (rows && started < freshUntil) return rows;
      rows = db.prepare(`
        SELECT u.name, best.completed_count
        FROM (
          SELECT user_id, COUNT(*) AS completed_count, MAX(completed_at) AS finished_at
          FROM progress WHERE completed = 1
          GROUP BY user_id ORDER BY completed_count DESC, finished_at ASC LIMIT 5
        ) best
        JOIN users u ON u.id = best.user_id
        ORDER BY best.completed_count DESC, best.finished_at ASC
      `).all() as unknown[];
      const finished = now();
      freshUntil = finished + (finished - started) * 1000;
      return rows;
    },
    /** For deleted accounts, whose name must not stay visible. */
    forget() { rows = null; },
  };
}
