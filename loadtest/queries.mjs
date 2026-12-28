// Times the database work behind each request, alone, on a filled database.
// Usage: node loadtest/queries.mjs <database file>
import Database from 'better-sqlite3';
const db = new Database(process.argv[2], { readonly: true });
const users = db.prepare('SELECT MAX(id) n FROM users').get().n;
const id = () => 1 + Math.floor(Math.random() * users);
const queries = {
  'log in: find account by email': ['SELECT * FROM users WHERE lower(email) = ?', () => [`learner${id()}@example.invalid`]],
  'my submissions': ['SELECT * FROM submissions WHERE user_id = ? ORDER BY id DESC', () => [id()]],
  'lab review: newest submission': ['SELECT id FROM submissions WHERE user_id=? AND module_id=? ORDER BY id DESC LIMIT 1', () => [id(), 'mod-1']],
  'chat list': ['SELECT * FROM chat_sessions WHERE user_id = ? AND module_id = ? ORDER BY created_at DESC', () => [id(), 'mod-1']],
  'chat history': ['SELECT role, content FROM chat_history WHERE user_id = ? AND module_id = ? AND session_id = ? ORDER BY id DESC LIMIT 15', () => { const u = id(); return [u, 'mod-1', `seed_${u}`]; }],
  'progress': ['SELECT module_id, completed FROM progress WHERE user_id = ?', () => [id()]],
  'leaderboard': [`SELECT u.name, COUNT(p.module_id) as completed_count FROM users u JOIN progress p ON u.id = p.user_id AND p.completed = 1
    GROUP BY u.id ORDER BY completed_count DESC, MAX(p.completed_at) ASC LIMIT 5`, () => []],
};
const rows = {};
for (const [name, [sql, args]] of Object.entries(queries)) {
  const statement = db.prepare(sql), times = [];
  statement.all(...args());
  const until = Date.now() + 1500;
  while (times.length < 200 && Date.now() < until) { const t = performance.now(); statement.all(...args()); times.push(performance.now() - t); }
  times.sort((a, b) => a - b);
  rows[name] = { 'typical ms': Number(times[times.length >> 1].toFixed(3)), plan: db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...args()).map(r => r.detail).join('; ').slice(0, 90) };
}
console.table(rows);
