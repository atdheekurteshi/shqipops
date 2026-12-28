import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import Database from 'better-sqlite3';

async function start(t) {
  const directory = await mkdtemp(join(tmpdir(), 'shqipops-scale-'));
  const reservation = createServer();
  await new Promise(r => reservation.listen(0, '127.0.0.1', r));
  const port = reservation.address().port;
  await new Promise(r => reservation.close(r));
  const child = spawn(process.execPath, [resolve('dist/server.cjs')], {
    cwd: directory,
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port), DB_PATH: join(directory, 'devops.db'),
      JWT_SECRET: 'local-regression-test-secret-at-least-32-characters', GEMINI_API_KEY: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise((accept, reject) => {
    child.once('exit', code => reject(new Error(`Server exited ${code}`)));
    child.stdout.on('data', data => data.toString().includes('Server running') && accept());
  });
  const db = new Database(join(directory, 'devops.db'));
  t.after(async () => {
    db.close();
    child.kill();
    await new Promise(r => child.once('exit', r));
    await rm(directory, { recursive: true, force: true });
  });
  return { db, url: `http://127.0.0.1:${port}` };
}

test('per-user queries use an index instead of reading the whole table', async t => {
  const { db } = await start(t);
  for (const sql of [
    'SELECT * FROM users WHERE lower(email) = ?',
    'SELECT * FROM submissions WHERE user_id = ? ORDER BY id DESC',
    'SELECT * FROM chat_sessions WHERE user_id = ? AND module_id = ? ORDER BY created_at DESC',
    'SELECT role, content FROM chat_history WHERE user_id = ? AND module_id = ? AND session_id = ? ORDER BY created_at ASC',
  ]) {
    const plan = db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...Array(sql.split('?').length - 1).fill('x'));
    assert.ok(plan.some(step => step.detail.includes('USING INDEX')), `${sql}: ${JSON.stringify(plan)}`);
    assert.ok(!plan.some(step => step.detail.startsWith('SCAN')), `${sql}: ${JSON.stringify(plan)}`);
  }
});

test('leaderboard ranks finished modules first and fills up with other students', async t => {
  const { db, url } = await start(t);
  const addUser = db.prepare('INSERT INTO users (id, name, email) VALUES (?, ?, ?)');
  for (let id = 1; id <= 7; id++) addUser.run(id, `Student ${id}`, `s${id}@example.com`);
  const addProgress = db.prepare('INSERT INTO progress (user_id, module_id, completed) VALUES (?, ?, ?)');
  addProgress.run(6, 'mod-1', 1);
  addProgress.run(6, 'mod-2', 1);
  addProgress.run(3, 'mod-1', 1);
  addProgress.run(5, 'mod-1', 0);
  const { leaderboard } = await (await fetch(`${url}/api/leaderboard`)).json();
  assert.equal(leaderboard.length, 5);
  assert.deepEqual(leaderboard.map(row => row.completed_count), [2, 1, 0, 0, 0]);
  assert.deepEqual(leaderboard.slice(0, 2).map(row => row.name), ['Student 6', 'Student 3']);
  assert.equal(new Set(leaderboard.map(row => row.name)).size, 5);
});

test('registering the same email twice at once creates one account', async t => {
  const { db, url } = await start(t);
  const register = () => fetch(`${url}/api/auth/register`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Twice', email: 'twice@example.com', password: 'password123' }),
  }).then(res => res.status);
  assert.deepEqual((await Promise.all([register(), register()])).sort(), [200, 409]);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users').get().n, 1);
});
