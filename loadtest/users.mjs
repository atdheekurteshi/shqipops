// Worker thread: plays many learners at once. Each one waits, does something a learner does, and repeats.
// The request lists were recorded from the real app in a browser.
import http from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { parentPort, workerData } from 'node:worker_threads';
import jwt from 'jsonwebtoken';
import { PASSWORD, emailOf } from './seed.mjs';

const { port, secret, users, firstUser, accounts, think, warmup, duration, mix, client, sockets, run } = workerData;
const agent = new http.Agent({ keepAlive: true, maxSockets: sockets });
const measureFrom = Date.now() + warmup * 1000;
const stopAt = measureFrom + duration * 1000;
const stats = {};
const etags = new Map();
let bytes = 0, registered = 0;

const files = readdirSync(`${client}/assets`);
const html = readFileSync(`${client}/index.html`, 'utf8');
const page = [...html.matchAll(/\/assets\/[^"]+/g)].map(m => m[0]);
const asset = (...names) => names.flatMap(n => files.filter(f => f.startsWith(n)).map(f => `/assets/${f}`));
const homeAssets = [...new Set([...page, ...asset('inter-latin-wght', 'jetbrains-mono-latin-wght')])];
const dashboardAssets = asset('Dashboard-', 'download-', 'loader-circle-', 'index-').filter(a => !homeAssets.includes(a) && a.endsWith('.js'));
const moduleAssets = asset('ModuleView-', 'trash-2-');
let assetsAreImmutable = false;

function request(name, user, method, path, body, headers = {}) {
  const started = performance.now(), at = Date.now();
  return new Promise(done => {
    let status = 0, size = 0;
    const finish = result => {
      if (at < measureFrom || at >= stopAt) return done(result);
      const s = stats[name] ??= { times: [], errors: {} };
      s.times.push(performance.now() - started);
      bytes += size;
      if (!(status >= 200 && status < 400)) { const why = status || result.error; s.errors[why] = (s.errors[why] || 0) + 1; }
      done(result);
    };
    const payload = body && JSON.stringify(body);
    const req = http.request({
      agent, port, host: '127.0.0.1', method, path, timeout: 30_000,
      headers: {
        // Each learner has an address of their own, as behind a real proxy.
        'X-Forwarded-For': `10.${user.id >> 16 & 255}.${user.id >> 8 & 255}.${user.id & 255}`,
        ...(user.token && { Authorization: `Bearer ${user.token}` }),
        ...(payload && { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }),
        ...headers,
      },
    }, res => {
      status = res.statusCode;
      const chunks = [];
      res.on('data', c => { size += c.length; if (method === 'POST') chunks.push(c); });
      res.on('end', () => finish({ status, headers: res.headers, body: chunks.length ? Buffer.concat(chunks).toString() : '' }));
      res.on('error', e => finish({ error: e.code }));
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })));
    req.on('error', e => finish({ error: e.code || 'ERROR' }));
    req.end(payload);
  });
}

const get = (name, user, path, headers) => request(name, user, 'GET', path, undefined, headers);
const files_ = (user, list, cached) => Promise.all(list.map(async path => {
  const known = cached && etags.get(path);
  const res = await get(known ? 'file check' : 'file download', user, path, known ? { 'If-None-Match': known } : {});
  if (res.headers?.etag) etags.set(path, res.headers.etag);
  if (/immutable/.test(res.headers?.['cache-control'] || '')) assetsAreImmutable = true;
}));
const dashboard = u => Promise.all([
  get('AI usage', u, '/api/ai/usage'), get('profile', u, '/api/auth/me'),
  get('progress', u, '/api/progress'), get('leaderboard', u, '/api/leaderboard'),
]);
const learning = u => Promise.all([get('progress', u, '/api/progress'), get('my submissions', u, '/api/submissions')]);
const moduleOf = u => `mod-${1 + u.id % 14}`;

const actions = {
  async openModule(u) { await Promise.all([learning(u), get('chat list', u, `/api/chat/sessions/${moduleOf(u)}`)]); },
  openDashboard: dashboard,
  async reloadPage(u) {
    await get('page', u, '/dashboard');
    // The browser asks again about every file unless the server said that it never changes.
    if (!assetsAreImmutable) await files_(u, [...homeAssets, ...dashboardAssets], true);
    await get('profile', u, '/api/auth/me');
    await dashboard(u);
  },
  async firstVisit(u) {
    await get('page', u, '/');
    await files_(u, homeAssets, false);
    await files_(u, [...dashboardAssets, ...moduleAssets], false);
  },
  async submitLab(u) {
    await request('submit lab', u, 'POST', '/api/submissions', {
      module_id: moduleOf(u), github_url: 'https://github.com/example/lab', explanation: 'My pipeline works. '.repeat(20),
      terminal_output: 'ok\n'.repeat(100), request_id: `load-${u.id}-${Date.now()}`,
    });
    await learning(u);
  },
  async askTutor(u) {
    const res = await request('AI answer', u, 'POST', '/api/chat', { question: 'What does a Dockerfile do?', context: 'Containers', moduleId: moduleOf(u), sessionId: u.chat });
    try { u.chat = JSON.parse(res.body).sessionId; } catch {}
  },
  async useTerminal(u) { await request('AI answer', u, 'POST', '/api/terminal', { command: 'kubectl get pods', history: [] }); },
  async logIn(u) { await request('log in', { id: u.id }, 'POST', '/api/auth/login', { email: emailOf(u.id), password: PASSWORD }); },
  async signUp(u) {
    const id = `${run}-${firstUser}-${registered++}`;
    await request('sign up', { id: u.id + 7_000_000 + registered }, 'POST', '/api/auth/register', { name: 'New learner', email: `new${id}@example.invalid`, password: PASSWORD });
  },
};

const total = Object.values(mix).reduce((a, b) => a + b, 0);
function pick() {
  let r = Math.random() * total;
  for (const [name, share] of Object.entries(mix)) if ((r -= share) < 0) return name;
  return Object.keys(mix)[0];
}
// Rounded, so that a million waiting learners share a few hundred timers' lists.
const pause = () => Math.max(50, Math.round(-Math.log(1 - Math.random()) * think * 10) * 100);
function live(user) {
  const wait = pause();
  if (Date.now() + wait >= stopAt) return;
  setTimeout(async () => { await actions[pick()](user); live(user); }, wait);
}
for (let i = 0; i < users; i++) {
  const id = 1 + (firstUser + i) % accounts;
  live({ id, token: jwt.sign({ id, v: 0 }, secret, { expiresIn: '1d' }) });
}
const report = () => {
  parentPort.postMessage({ stats: Object.fromEntries(Object.entries(stats).map(([k, s]) => [k, { errors: s.errors, times: Float32Array.from(s.times) }])), bytes });
  process.exit(0);
};
// Requests that are still waiting get their full 30 seconds, so a stuck server counts as timeouts.
const check = setInterval(() => {
  if (Date.now() < stopAt) return;
  const open = Object.keys(agent.sockets).length + Object.keys(agent.requests).length;
  if (!open || Date.now() > stopAt + 31_000) { clearInterval(check); report(); }
}, 250);
