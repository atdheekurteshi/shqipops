// Guards what keeps the app fast with many learners. The load test itself is in loadtest/.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import Database from 'better-sqlite3';
import { build } from 'esbuild';

await build({ entryPoints: ['server/leaderboard.ts', 'server/passwords.ts'], bundle: true, platform: 'node', format: 'esm', packages: 'external', outdir: '.test-build', outExtension: { '.js': '.mjs' }, logLevel: 'error' });
const { createLeaderboard } = await import('../.test-build/leaderboard.mjs');
const { checkPassword, hashPassword, PasswordsBusy } = await import('../.test-build/passwords.mjs');

async function start(t) {
  const directory = await mkdtemp(join(tmpdir(), 'shqipops-scale-'));
  const port = await new Promise(done => { const s = createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => done(p)); }); });
  const child = spawn(process.execPath, [resolve('dist/server.cjs')], { stdio: ['ignore', 'pipe', 'inherit'],
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port), DB_PATH: join(directory, 'test.db'), JWT_SECRET: 'local-scale-test-secret-at-least-32-characters', AUTH_RATE_LIMIT: '1000' } });
  t.after(async () => { child.kill(); await new Promise(r => child.once('exit', r)); await rm(directory, { recursive: true, force: true }); });
  await new Promise((ok, fail) => { child.stdout.on('data', d => String(d).includes('Server running') && ok()); child.once('exit', code => fail(new Error(`Server exited ${code}`))); });
  const db = new Database(join(directory, 'test.db'));
  t.after(() => db.close());
  const call = (path, { token, body } = {}) => fetch(`http://127.0.0.1:${port}${path}`, { method: body ? 'POST' : 'GET',
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  const register = email => call('/api/auth/register', { body: { name: 'Learner', email, password: 'correct-test-password' } });
  return { db, call, register };
}

test('looking up one learner never reads a whole table', async t => {
  const { db } = await start(t);
  for (const sql of [
    'SELECT * FROM users WHERE lower(email) = ?',
    'SELECT * FROM submissions WHERE user_id = ? ORDER BY id DESC',
    'SELECT id FROM submissions WHERE user_id = ? AND module_id = ? ORDER BY id DESC LIMIT 1',
    'SELECT * FROM chat_sessions WHERE user_id = ? AND module_id = ? ORDER BY created_at DESC',
    'SELECT role, content FROM chat_history WHERE user_id = ? AND module_id = ? AND session_id = ? ORDER BY id DESC LIMIT 15',
    'DELETE FROM chat_history WHERE user_id = ?',
  ]) {
    const plan = db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...Array(sql.split('?').length - 1).fill('1')).map(r => r.detail).join('; ');
    assert.match(plan, /SEARCH/, sql); assert.doesNotMatch(plan, /SCAN/, `${sql}: ${plan}`);
  }
});

test('built files are kept by browsers for good, pages are not', async t => {
  const { call } = await start(t);
  const file = readdirSync('dist/client/assets').find(f => f.endsWith('.js'));
  assert.equal((await call(`/assets/${file}`)).headers.get('cache-control'), 'public, max-age=31536000, immutable');
  for (const path of ['/', '/dashboard', '/assets/missing.js']) assert.doesNotMatch((await call(path)).headers.get('cache-control'), /immutable/, path);
});

test('the same email registered twice at once makes one account', async t => {
  const { db, register } = await start(t);
  const statuses = (await Promise.all([register('twin@example.invalid'), register('Twin@example.invalid')])).map(r => r.status).sort();
  assert.deepEqual(statuses, [200, 409]);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM users').get().n, 1);
});

test('the instructor gets the waiting projects first and never the whole table', async t => {
  const { db, call, register } = await start(t);
  const { token, user } = await (await register('teacher@example.invalid')).json();
  db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(user.id);
  const add = db.prepare("INSERT INTO submissions (user_id, module_id, github_url, explanation, status) VALUES (?, 'mod-1', 'https://github.com/a/b', 'x', ?)");
  for (let i = 0; i < 3; i++) add.run(user.id, 'submitted');
  for (let i = 0; i < 300; i++) add.run(user.id, 'approved');
  const list = async () => (await call('/api/admin/submissions', { token })).json();
  let { submissions, waiting } = await list();
  assert.equal(waiting, 3); assert.equal(submissions.length, 200);
  assert.deepEqual(submissions.slice(0, 4).map(s => s.id), [3, 2, 1, 303]);
  assert.equal(submissions[0].user_email, 'teacher@example.invalid');
  for (let i = 0; i < 250; i++) add.run(user.id, 'submitted');
  ({ submissions, waiting } = await list());
  assert.equal(waiting, 253); assert.equal(submissions.length, 200); assert.ok(submissions.every(s => s.status === 'submitted'));
});

test('the leaderboard is reused for as long as it was expensive, and forgets on request', () => {
  let clock = 0, reads = 0;
  const board = createLeaderboard({ prepare: () => ({ all: () => { reads++; clock += 5; return [reads]; } }) }, () => clock);
  assert.deepEqual(board.top(), [1]);
  clock += 4999; assert.deepEqual(board.top(), [1]);
  clock += 1; assert.deepEqual(board.top(), [2]);
  board.forget(); assert.deepEqual(board.top(), [3]);
});

test('password checks run beside other work, and a flood is refused instead of queued', async () => {
  const hash = await hashPassword('correct');
  let ticks = 0; const timer = setInterval(() => ticks++, 1);
  const checks = await Promise.allSettled(Array.from({ length: 60 }, (_, i) => checkPassword(i ? 'wrong' : 'correct', hash)));
  clearInterval(timer);
  assert.equal(checks[0].value, true); assert.equal(checks[1].value, false);
  assert.equal(checks.filter(c => c.reason instanceof PasswordsBusy).length, 20);
  assert.ok(ticks > 20, `the main thread was blocked (${ticks} ticks)`);
  assert.equal(await checkPassword('correct', hash), true);
});
