// Load test: starts a private copy of the app with a filled database and plays learners against it.
// It never contacts a live site, Google, Stripe or a mail server. See loadtest/README.md.
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { build } from 'esbuild';
import { seed } from './seed.mjs';

const { values: o } = parseArgs({ options: {
  users: { type: 'string', default: '100,1000,5000' }, accounts: { type: 'string', default: '10000' },
  think: { type: 'string', default: '30' }, warmup: { type: 'string', default: '10' }, duration: { type: 'string', default: '30' },
  mix: { type: 'string' }, app: { type: 'string', default: '.' }, wrap: { type: 'string', default: '' }, workers: { type: 'string', default: '1' },
  processes: { type: 'string', default: '1' }, json: { type: 'string' }, 'keep-going': { type: 'boolean', default: false },
} });
// Out of 100 things learners do. An assumption: replace it with real numbers once the app has visitors.
const everyday = { openModule: 40, openDashboard: 25, reloadPage: 12, firstVisit: 3, submitLab: 3, askTutor: 10, useTerminal: 5, logIn: 1.5, signUp: 0.5 };
const mix = o.mix ? Object.fromEntries(o.mix.split(',').map(p => { const [k, v] = p.split('='); return [k, Number(v ?? 1)]; })) : everyday;
const app = resolve(o.app), accounts = Number(o.accounts), secret = 'load-test-only-secret-load-test-only-secret';
const cache = join(tmpdir(), 'shqipops-loadtest');
mkdirSync(cache, { recursive: true });
if (!existsSync(join(app, 'dist/client/index.html'))) throw new Error('Run `npm run build` first');
const entry = join(app, '.test-build/load-server.cjs');
await build({ absWorkingDir: app, entryPoints: ['server.ts'], bundle: true, platform: 'node', format: 'cjs', packages: 'external', logLevel: 'error',
  alias: { '@google/genai': resolve(import.meta.dirname, 'ai-stub.mjs') }, outfile: entry });

const freePort = () => new Promise(done => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)); }); });
async function start(file, port) {
  const command = [...o.wrap.split(' ').filter(Boolean), process.execPath, entry];
  const child = spawn(command[0], command.slice(1), { cwd: app, stdio: ['ignore', 'pipe', 'inherit'], env: {
    PATH: process.env.PATH, NODE_ENV: 'production', PORT: String(port), DB_PATH: file, JWT_SECRET: secret, TRUST_PROXY: '1',
    GEMINI_API_KEY: 'none', AI_ENABLED: 'true', AI_DAILY_USER_LIMIT: '100000', AI_DAILY_GLOBAL_LIMIT: '100000' } });
  await new Promise((ok, fail) => { child.stdout.on('data', d => String(d).includes('Server running') && ok()); child.once('exit', c => fail(new Error(`Server exited: ${c}`))); });
  return child;
}
const stop = child => new Promise(done => { if (child.exitCode !== null || child.signalCode) return done(); child.once('exit', done); child.kill(); });

const template = join(cache, `seed-${accounts}.db`);
const work = join(cache, `run-${process.pid}.db`);
const clear = f => { for (const s of ['', '-wal', '-shm']) rmSync(f + s, { force: true }); };
if (!existsSync(template)) {
  const fresh = `${template}.${process.pid}`;
  await stop(await start(fresh, await freePort()));
  seed(fresh, accounts);
  copyFileSync(fresh, template); clear(fresh);
}
copyFileSync(template, work);

const cpuSeconds = pid => { try { const f = readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1].split(' '); return (Number(f[11]) + Number(f[12])) / 100; } catch { return NaN; } };
const memoryMb = pid => { try { return Number(/VmRSS:\s+(\d+)/.exec(readFileSync(`/proc/${pid}/status`, 'utf8'))[1]) / 1024; } catch { return NaN; } };
const at = (sorted, p) => sorted.length ? Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))]) : null;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function stage(users) {
  const ports = [], servers = [];
  for (let i = 0; i < Number(o.processes); i++) { ports.push(await freePort()); servers.push(await start(work, ports[i])); }
  let crashed = false;
  servers.forEach(s => s.once('exit', () => { crashed = true; }));
  const n = Number(o.workers), warmup = Number(o.warmup), duration = Number(o.duration);
  const results = Array.from({ length: n }, (_, i) => new Promise((ok, fail) => {
    const w = new Worker(new URL('./users.mjs', import.meta.url), { workerData: {
      port: ports[i % ports.length], secret, accounts, users: Math.floor(users / n), firstUser: Math.floor(users / n) * i, think: Number(o.think), warmup, duration, mix,
      client: join(app, 'dist/client'), sockets: Math.floor(12000 / n), run: Date.now() } });
    let out; w.on('message', m => { out = m; }); w.on('error', fail); w.on('exit', () => out ? ok(out) : fail(new Error('Worker ended early')));
  }));
  // What a hosting platform sees: Render fails a health check that takes over 5 seconds.
  let healthy = true, slowestHealth = 0, peak = 0;
  const probe = setInterval(async () => {
    peak = Math.max(peak, servers.reduce((a, s) => a + memoryMb(s.pid), 0) || 0);
    const t = performance.now();
    try { const r = await fetch(`http://127.0.0.1:${ports[0]}/healthz`, { signal: AbortSignal.timeout(5000) }); await r.text(); healthy &&= r.ok; } catch { healthy = false; }
    slowestHealth = Math.max(slowestHealth, performance.now() - t);
  }, 1000);
  await sleep(warmup * 1000);
  const cpu = servers.map(s => cpuSeconds(s.pid));
  await sleep(duration * 1000);
  const used = servers.reduce((a, s, i) => a + cpuSeconds(s.pid) - cpu[i], 0);
  clearInterval(probe);
  const parts = await Promise.all(results);
  const byName = {};
  for (const p of parts) for (const [k, s] of Object.entries(p.stats)) {
    const t = byName[k] ??= { times: [], errors: {} };
    for (const x of s.times) t.times.push(x);
    for (const [e, c] of Object.entries(s.errors)) t.errors[e] = (t.errors[e] || 0) + c;
  }
  const line = s => { s.times.sort((a, b) => a - b); return { count: s.times.length, p50: at(s.times, .5), p95: at(s.times, .95), p99: at(s.times, .99), errors: s.errors }; };
  const count = f => Object.entries(byName).filter(([k]) => f(k)).reduce((a, [, s]) => a + s.times.length, 0);
  const app_ = { times: [], errors: {} };
  // AI answers wait for the provider, so they are listed but do not count towards the app's own speed.
  for (const [k, s] of Object.entries(byName)) if (k !== 'AI answer') for (const x of s.times) app_.times.push(x);
  const errors = Object.values(byName).reduce((a, s) => a + Object.values(s.errors).reduce((x, y) => x + y, 0), 0);
  const overall = line(app_), requests = count(() => true);
  const result = { users, accounts, requestsPerSecond: Math.round(requests / duration), p50: overall.p50, p95: overall.p95, p99: overall.p99,
    errorPercent: Number((100 * errors / Math.max(1, requests)).toFixed(2)), cpuCores: Number((used / duration).toFixed(2)), memoryMb: Math.round(peak),
    mbitPerSecond: Math.round(parts.reduce((a, p) => a + p.bytes, 0) * 8 / duration / 1e6), slowestHealthMs: Math.round(slowestHealth), healthy, crashed };
  result.ok = result.p95 !== null && result.p95 < 1000 && result.errorPercent < 1 && healthy && !crashed;
  await Promise.all(servers.map(stop));
  return { ...result, requests: Object.fromEntries(Object.entries(byName).map(([k, s]) => [k, line(s)])) };
}

const all = [];
for (const users of o.users.split(',').map(Number)) {
  const r = await stage(users); all.push(r);
  const { requests, ...summary } = r;
  console.log(JSON.stringify(summary));
  console.table(requests);
  if (o.json) writeFileSync(o.json, JSON.stringify(all, null, 1));
  if (!r.ok && !o['keep-going']) break;
}
clear(work);
process.exit(0);
