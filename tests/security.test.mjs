import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import Stripe from 'stripe';
import Database from 'better-sqlite3';

const secret = 'local-regression-test-secret-at-least-32-characters';
const signingSecret = 'whsec_local_regression_only';
const entry = resolve('dist/server.cjs');

async function start(t, configured) {
  const directory = await mkdtemp(join(tmpdir(), 'shqipops-security-'));
  const reservation = createServer();
  await new Promise(r => reservation.listen(0, '127.0.0.1', r));
  const port = reservation.address().port;
  await new Promise(r => reservation.close(r));
  const child = spawn(process.execPath, [entry], {
    cwd: directory,
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port), JWT_SECRET: secret,
      STRIPE_SECRET_KEY: configured ? 'sk_test_local_regression_only' : '',
      STRIPE_WEBHOOK_SECRET: configured ? signingSecret : '', GEMINI_API_KEY: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  t.after(async () => {
    if (child.exitCode === null) {
      child.kill();
      await new Promise(r => child.once('exit', r));
    }
    await rm(directory, { recursive: true, force: true });
  });
  await new Promise((accept, reject) => {
    const timer = setTimeout(() => reject(new Error('Server did not start')), 15000);
    child.once('exit', code => { clearTimeout(timer); reject(new Error(`Server exited ${code}`)); });
    child.stdout.on('data', data => {
      if (data.toString().includes('Server running')) { clearTimeout(timer); accept(); }
    });
  });
  const post = (path, body, headers = {}) => fetch(`http://127.0.0.1:${port}${path}`, {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const get = path => fetch(`http://127.0.0.1:${port}${path}`);
  return { directory, post, get };
}

test('health reports AI configuration without claiming live verification', async t => {
  const { get } = await start(t, false);
  for (let i = 0; i < 3; i++) {
    const response = await get('/api/health');
    const health = await response.json();
    assert.equal(health.database, true);
    assert.equal(health.aiConfigured, false);
    assert.equal(health.aiVerified, false);
    assert.equal('ai' in health, false);
  }
});

test('login rejects wrong passwords without changing credentials or creating users', async t => {
  const { post, directory } = await start(t, false);
  const credentials = { email: 'security@example.invalid', password: 'correct-test-password' };
  const registration = await post('/api/auth/register', { ...credentials, name: 'Security test' });
  assert.equal(registration.status, 200);
  const { token, user } = await registration.json();
  assert.equal(user.role, 'student');
  assert.equal(user.is_contributor, 0);
  assert.equal((await post('/api/auth/login', { ...credentials, password: 'wrong' })).status, 401);
  assert.equal((await post('/api/auth/login', credentials)).status, 200);
  assert.equal((await post('/api/auth/login', { email: 'absent@example.invalid', password: 'x' })).status, 401);
  const db = new Database(join(directory, 'devops.db'));
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM users').get().count, 1);
  assert.equal(db.prepare('SELECT is_contributor FROM users WHERE id = ?').get(user.id).is_contributor, 0);
  db.close();
  assert.equal((await post('/api/auth/login', { email: [], password: {} })).status, 400);
  assert.equal((await post('/api/contribute', {}, { authorization: `Bearer ${token}` })).status, 503);
  assert.equal((await post('/api/webhook', {})).status, 503);
  const privileged = await post('/api/auth/register', {
    name: 'Unverified', email: 'atdhee.kurteshi@gmail.com', password: 'test-password',
  });
  assert.equal((await privileged.json()).user.role, 'student');
});

test('server refuses to start without a configured JWT secret', async () => {
  const child = spawn(process.execPath, [entry], {
    env: { ...process.env, NODE_ENV: 'production', JWT_SECRET: '' },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let error = '';
  child.stderr.on('data', data => { error += data; });
  const code = await new Promise(resolve => child.once('exit', resolve));
  assert.notEqual(code, 0);
  assert.match(error, /JWT_SECRET must be configured/);
});

test('webhook verifies original bytes and only grants access for signed paid events', async t => {
  const { directory, post } = await start(t, true);
  const registration = await post('/api/auth/register', {
    name: 'Payment test', email: 'payment@example.invalid', password: 'test-password',
  });
  const { user } = await registration.json();
  const db = new Database(join(directory, 'devops.db'));
  t.after(() => db.close());
  db.prepare('INSERT INTO checkout_receipts (id,user_id,amount,currency) VALUES (?,?,?,?)').run('cs_local_security',user.id,1900,'usd');
  const contribution = () => db.prepare('SELECT is_contributor FROM users WHERE id = ?').get(user.id).is_contributor;
  const event = status => JSON.stringify({
    id: 'evt_local_test', type: 'checkout.session.completed',
    data: { object: { id:'cs_local_security',amount_total:1900,currency:'usd',mode: 'payment', payment_status: status, client_reference_id: String(user.id) } },
  }, null, 2);
  const paid = event('paid');
  assert.equal((await post('/api/webhook', paid)).status, 400);
  assert.equal(contribution(), 0);
  const header = payload => Stripe.webhooks.generateTestHeaderString({ payload, secret: signingSecret });
  assert.equal((await post('/api/webhook', paid + ' ', { 'stripe-signature': header(paid) })).status, 400);
  assert.equal(contribution(), 0);
  const unpaid = event('unpaid');
  assert.equal((await post('/api/webhook', unpaid, { 'stripe-signature': header(unpaid) })).status, 200);
  assert.equal(contribution(), 0);
  assert.equal((await post('/api/webhook', paid, { 'stripe-signature': header(paid) })).status, 200);
  assert.equal(contribution(), 1);
  assert.equal((await post('/api/webhook', paid, { 'stripe-signature': header(paid) })).status, 200);
  assert.equal(contribution(), 1);
});

test('chat requires a session belonging to the caller and requested module', async t => {
  const { directory, post } = await start(t, false);
  async function register(email) {
    const response = await post('/api/auth/register', { name: 'Chat test', email, password: 'local-test-password' });
    assert.equal(response.status, 200);
    return response.json();
  }
  const owner = await register('owner@example.invalid');
  const other = await register('other@example.invalid');
  const ownerHeaders = { authorization: `Bearer ${owner.token}` };
  const otherHeaders = { authorization: `Bearer ${other.token}` };
  const created = await post('/api/chat/sessions/linux', {}, ownerHeaders);
  assert.equal(created.status, 200);
  const { session } = await created.json();
  const db = new Database(join(directory, 'devops.db'));
  t.after(() => db.close());
  const payload = { question: 'Attempt to rename a session', moduleId: 'linux', sessionId: session.id };
  const forbidden = [
    [payload, otherHeaders],
    [{ ...payload, moduleId: 'networking' }, ownerHeaders],
    [{ ...payload, sessionId: 'does-not-exist' }, ownerHeaders],
  ];
  for (const [body, headers] of forbidden) {
    assert.equal((await post('/api/chat', body, headers)).status, 404);
  }
  assert.equal(db.prepare('SELECT title FROM chat_sessions WHERE id = ?').get(session.id).title, session.title);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM chat_history').get().count, 0);
  for (const body of [
    { ...payload, question: {} }, { ...payload, question: ' ' },
    { ...payload, moduleId: [] }, { ...payload, sessionId: {} },
  ]) {
    assert.equal((await post('/api/chat', body, ownerHeaders)).status, 400);
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM chat_history').get().count, 0);
  const valid = await post('/api/chat', payload, ownerHeaders);
  assert.equal(valid.status, 503); // Valid ownership reaches disabled-provider gate.
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM chat_history').get().count, 0);
  const firstChat = await post('/api/chat', { question: 'Explain git', moduleId: 'git', sessionId: '' }, ownerHeaders);
  assert.equal(firstChat.status, 503);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM chat_sessions WHERE module_id='git'").get().count,0);
});

test('students cannot self-complete a module until its submission is approved', async t => {
  const { directory, post } = await start(t, false);
  const registration = await post('/api/auth/register', { name: 'Progress test', email: 'progress@example.invalid', password: 'local-test-password' });
  const { token, user } = await registration.json();
  const headers = { authorization: `Bearer ${token}` };
  const db = new Database(join(directory, 'devops.db'));
  t.after(() => db.close());
  const done = () => db.prepare("SELECT completed FROM progress WHERE user_id = ? AND module_id = 'mod-1'").get(user.id)?.completed ?? 0;
  assert.equal((await post('/api/progress', { module_id: 'mod-1', completed: true }, headers)).status, 403);
  assert.equal(done(), 0);
  db.prepare("INSERT INTO submissions (user_id, module_id, github_url, explanation, status) VALUES (?, 'mod-1', 'https://github.com/x/y', 'x', 'submitted')").run(user.id);
  assert.equal((await post('/api/progress', { module_id: 'mod-1', completed: true }, headers)).status, 403);
  db.prepare("UPDATE submissions SET status = 'approved' WHERE user_id = ?").run(user.id);
  assert.equal((await post('/api/progress', { module_id: 'mod-1', completed: true }, headers)).status, 200);
  assert.equal(done(), 1);
  assert.equal((await post('/api/progress', { module_id: 'mod-1', completed: false }, headers)).status, 200);
  assert.equal(done(), 0);
});

test('registration validates input, rejects duplicates and login is case-insensitive and rate limited', async t => {
  const { post } = await start(t, false);
  const reg = body => post('/api/auth/register', { name: 'Reg test', ...body });
  assert.equal((await reg({ email: 'not-an-email', password: 'local-test-password' })).status, 400);
  assert.equal((await reg({ email: 'short@example.invalid', password: 'short' })).status, 400);
  assert.equal((await reg({ email: 'Case@Example.invalid', password: 'local-test-password' })).status, 200);
  assert.equal((await reg({ email: 'case@example.invalid', password: 'local-test-password' })).status, 409);
  assert.equal((await post('/api/auth/login', { email: 'CASE@example.invalid', password: 'local-test-password' })).status, 200);
  let last;
  for (let i = 0; i < 10; i++) last = await post('/api/auth/login', { email: 'case@example.invalid', password: 'wrong-password' });
  assert.equal(last.status, 429);
});
