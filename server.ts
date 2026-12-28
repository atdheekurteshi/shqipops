import express from 'express';
import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import Stripe from 'stripe';
import crypto from 'crypto';
import {validModule,validSubmission} from './server/learningInput';
import { createAiBudget, validAiInput } from './server/aiBudget';
import { CONTRIBUTION_AMOUNT, CONTRIBUTION_CURRENCY, publicOrigin, checkoutUrl, matchesPayment } from './server/paymentPolicy';
import { askDevOpsGuru, simulateTerminal, explainCommand, reviewSubmission, generateQuiz, generateRoadmap } from './src/services/geminiService';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be configured with at least 32 characters');
}

// Stripe must receive the original bytes before the JSON parser.
app.use('/api/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
// Behind a reverse proxy (Render, Fly, Nginx...) set TRUST_PROXY=1 so rate limiting sees real client IPs.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
app.use(cookieParser());

// Database setup
const db = new Database(process.env.DB_PATH || 'devops.db');
// WAL is required by Litestream, which streams the database to off-site storage (see DEPLOY.md).
// busy_timeout makes writes wait for its short checkpoint locks instead of failing.
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;
// Used so that a login for an unknown email takes as long as a wrong password.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), 10);

// Minimal in-memory rate limiter for auth endpoints (per IP, per route).
function rateLimit(maxAttempts: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: any, res: any, next: any) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      if (hits.size > 10000) {
        for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      }
      return next();
    }
    entry.count += 1;
    if (entry.count > maxAttempts) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
    }
    next();
  };
}
const authRateLimit = rateLimit(Number(process.env.AUTH_RATE_LIMIT) || 10, 15 * 60 * 1000);
// Admin roles are never granted by email. Grant one with: npm run set-admin -- user@example.com

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'student',
    is_contributor BOOLEAN DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    last_login_date TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS checkout_receipts (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    amount INTEGER NOT NULL,
    currency TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    paid_event_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS submission_requests (
    user_id INTEGER NOT NULL, request_id TEXT NOT NULL, payload TEXT NOT NULL,
    submission_id INTEGER NOT NULL, PRIMARY KEY(user_id,request_id)
  );
  CREATE TABLE IF NOT EXISTS progress (
    user_id INTEGER,
    module_id TEXT,
    completed BOOLEAN DEFAULT 0,
    completed_at DATETIME,
    PRIMARY KEY (user_id, module_id)
  );
  CREATE TABLE IF NOT EXISTS chat_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    module_id TEXT,
    role TEXT,
    content TEXT,
    session_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS chat_sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    module_id TEXT,
    title TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    module_id TEXT,
    github_url TEXT,
    screenshot_url TEXT,
    explanation TEXT,
    terminal_output TEXT,
    status TEXT DEFAULT 'submitted',
    admin_feedback TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migrations & Bootstrap
try {
  db.exec("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'student'");
} catch (e) {}
try {
  db.exec("ALTER TABLE users ADD COLUMN is_contributor BOOLEAN DEFAULT 0");
} catch (e) {}
try {
  db.exec("ALTER TABLE users ADD COLUMN current_streak INTEGER DEFAULT 0");
} catch (e) {}
try {
  db.exec("ALTER TABLE users ADD COLUMN last_login_date TEXT");
} catch (e) {}
try {
  db.exec("ALTER TABLE submissions ADD COLUMN screenshot_url TEXT");
} catch (e) {}
try {
  db.exec("ALTER TABLE submissions ADD COLUMN terminal_output TEXT");
} catch (e) {}
try {
  db.exec("ALTER TABLE submissions ADD COLUMN admin_feedback TEXT");
} catch (e) {}
try {
  db.exec("ALTER TABLE submissions ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP");
} catch (e) {}
try {
  db.exec("ALTER TABLE chat_history ADD COLUMN session_id TEXT");
} catch (e) {}
// Every query below filters by these columns. Without the indexes each one reads its whole
// table, so pages slow down as accounts are added.
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_users_lower_email ON users(lower(email));
  CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions(user_id, module_id);
  CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON chat_sessions(user_id, module_id);
  CREATE INDEX IF NOT EXISTS idx_chat_history_user ON chat_history(user_id, module_id, session_id);
  CREATE INDEX IF NOT EXISTS idx_progress_completed ON progress(user_id) WHERE completed = 1;
`);
// Stripe setup
let stripeClient: Stripe | null = null;
function getStripe() {
  if (!stripeClient && process.env.STRIPE_SECRET_KEY) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}

const aiBudget = createAiBudget(db);
function reserveAi(req: any, res: any) {
  try {
    const result=aiBudget.reserve(req.user.id);
    if(result.ok)return true;
    if(result.status===429)res.setHeader('Retry-After',String(Math.ceil((Date.parse(new Date().toISOString().slice(0,10)+'T00:00:00Z')+86400000-Date.now())/1000)));
    res.status(result.status).json({code:result.code,error:result.status===429 ? 'Daily AI usage limit reached. Please try again after the daily reset.' : 'AI service is not enabled. Your input has not been processed.'});
  } catch {res.status(503).json({code:'AI_USAGE_UNAVAILABLE',error:'AI usage could not be reserved. Please try again later.'});}
  return false;
}
const aiGate = (kind:string) => (req:any,res:any,next:any) => {
  if(!validAiInput(kind,req.body))return res.status(400).json({error:'Invalid or oversized AI request'});
  if(reserveAi(req,res))next();
};

// Middleware
const authenticate = (req: any, res: any, next: any) => {
  let token = req.cookies.token;
  
  // Also check Authorization header for environments where cookies are blocked in iframes
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const secret = JWT_SECRET;
    const decoded = jwt.verify(token, secret) as any;
    
    if (!decoded || !decoded.id) {
      console.error('Invalid token payload:', decoded);
      return res.status(401).json({ error: 'Invalid token payload' });
    }

    // Get full user from DB to include role
    const user = db.prepare('SELECT id, name, email, role, is_contributor FROM users WHERE id = ?').get(Number(decoded.id)) as any;
    
    if (!user) {
      console.error(`User with ID ${decoded.id} not found in DB`);
      return res.status(401).json({ error: 'User no longer exists' });
    }
    
    req.user = user;
    next();
  } catch (err) {
    console.error('Authentication error details:', err);
    res.status(401).json({ error: 'Invalid token' });
  }
};

const adminOnly = (req: any, res: any, next: any) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
};

// API Routes
app.post('/api/auth/register', authRateLimit, async (req, res) => {
  const { password } = req.body;
  if (typeof req.body.name !== 'string' || typeof req.body.email !== 'string' || typeof password !== 'string' || !req.body.name.trim() || !req.body.email.trim() || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  if (name.length > 100) return res.status(400).json({ error: 'Name is too long' });
  if (!EMAIL_REGEX.test(email) || email.length > 254) return res.status(400).json({ error: 'Invalid email address' });
  if (password.length < MIN_PASSWORD_LENGTH || password.length > 128) {
    return res.status(400).json({ error: `Password must be between ${MIN_PASSWORD_LENGTH} and 128 characters` });
  }
  if (db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(email)) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const role = 'student';
    const stmt = db.prepare('INSERT INTO users (name, email, password, role, is_contributor) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(name, email, hashedPassword, role, 0);
    
    const secret = JWT_SECRET;
    const userId = Number(info.lastInsertRowid);
    const token = jwt.sign({ id: userId, email, name }, secret, { expiresIn: '7d' });
    res.cookie('token', token, { 
      httpOnly: true, 
      secure: true, 
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000 
    });
    console.log(`Registration successful for: ${email}, ID: ${userId}, role: ${role}`);
    res.json({ success: true, token, user: { id: userId, name, email, role, is_contributor: 0 } });
  } catch (err: any) {
    // The same email can be registered twice at once, because hashing gives way to other requests.
    if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    console.error(`Registration failed for: ${email}`, err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', authRateLimit, async (req, res) => {
  const { email, password } = req.body;
  
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(email.trim().toLowerCase()) as any;
  const passwordOk = await bcrypt.compare(password, user?.password || DUMMY_PASSWORD_HASH);
  if (!user || !passwordOk) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const secret = JWT_SECRET;
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, secret, { expiresIn: '7d' });
  
  // Use secure: true only in production or if requested, but for AIS iframe we often need it.
  // However, let's try lax and not-secure for local tests if needed, but here we stay with what works in iframes.
  res.cookie('token', token, { 
    httpOnly: true, 
    secure: true, 
    sameSite: 'none',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  
  console.log(`Login successful for: ${email}, role: ${user.role}`);
  res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role, is_contributor: user.is_contributor } });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});

app.get('/api/auth/me', authenticate, (req: any, res) => {
  const user = db.prepare('SELECT id, name, email, role, is_contributor, current_streak, last_login_date FROM users WHERE id = ?').get(req.user.id) as any;
  
  if (user) {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    if (user.last_login_date === yesterday) {
      // Increment streak
      db.prepare('UPDATE users SET current_streak = current_streak + 1, last_login_date = ? WHERE id = ?').run(today, user.id);
      user.current_streak += 1;
      user.last_login_date = today;
    } else if (user.last_login_date !== today) {
      // Reset streak or start new
      db.prepare('UPDATE users SET current_streak = 1, last_login_date = ? WHERE id = ?').run(today, user.id);
      user.current_streak = 1;
      user.last_login_date = today;
    }
  }

  res.json({ user });
});

app.get('/api/submissions', authenticate, (req: any, res) => {
  const submissions = db.prepare('SELECT * FROM submissions WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json({ submissions });
});

app.post('/api/submissions', authenticate, (req: any, res) => {
  if(!validSubmission(req.body))return res.status(400).json({error:'Invalid lab submission'});
  const {module_id,github_url,screenshot_url,explanation,terminal_output,request_id}=req.body;
  const payload=JSON.stringify([module_id,github_url,screenshot_url??'',explanation,terminal_output??'']);
  try {
    const result=db.transaction(()=>{
      if(request_id){
        const prior=db.prepare('SELECT * FROM submission_requests WHERE user_id=? AND request_id=?').get(req.user.id,request_id) as any;
        if(prior){if(prior.payload!==payload)return {conflict:true};return {submission:db.prepare('SELECT * FROM submissions WHERE id=? AND user_id=?').get(prior.submission_id,req.user.id)};}
      }
      const row=db.prepare('INSERT INTO submissions(user_id,module_id,github_url,screenshot_url,explanation,terminal_output) VALUES(?,?,?,?,?,?)').run(req.user.id,module_id,github_url,screenshot_url??'',explanation,terminal_output??'');
      if(request_id)db.prepare('INSERT INTO submission_requests(user_id,request_id,payload,submission_id) VALUES(?,?,?,?)').run(req.user.id,request_id,payload,row.lastInsertRowid);
      return {submission:db.prepare('SELECT * FROM submissions WHERE id=?').get(row.lastInsertRowid)};
    }).immediate();
    if(result.conflict)return res.status(409).json({error:'Submission retry differs from the original request'});
    res.json({success:true,submission:result.submission});
  }catch{res.status(503).json({error:'Submission could not be saved'});}
});

// Admin Submissions Management
app.get('/api/admin/submissions', authenticate, adminOnly, (req, res) => {
  const submissions = db.prepare(`
    SELECT s.*, u.name as user_name, u.email as user_email 
    FROM submissions s
    JOIN users u ON s.user_id = u.id
    ORDER BY s.created_at DESC
  `).all();
  res.json({ submissions });
});

app.post('/api/admin/submissions/:id/review', authenticate, adminOnly, (req, res) => {
  const {status,admin_feedback=''}=req.body;
  if(!['approved','rejected'].includes(status) || typeof admin_feedback!=='string' || admin_feedback.length>10000 || !/^[1-9]\d*$/.test(req.params.id))return res.status(400).json({error:'Invalid review'});
  try {
    const reviewed=db.transaction(()=>{
      const sub=db.prepare('SELECT user_id,module_id FROM submissions WHERE id=?').get(req.params.id) as any;
      if(!sub)return false;
      if(!validModule(sub.module_id))throw new Error('Unrecognized legacy module');
      const latest=db.prepare('SELECT id FROM submissions WHERE user_id=? AND module_id=? ORDER BY id DESC LIMIT 1').get(sub.user_id,sub.module_id) as any;
      if(latest?.id!==Number(req.params.id))return 'superseded' as const;
      db.prepare('UPDATE submissions SET status=?,admin_feedback=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(status,admin_feedback,req.params.id);
      if(status==='approved'){
        const now=new Date().toISOString();
        db.prepare('INSERT INTO progress(user_id,module_id,completed,completed_at) VALUES(?,?,1,?) ON CONFLICT(user_id,module_id) DO UPDATE SET completed=1,completed_at=excluded.completed_at').run(sub.user_id,sub.module_id,now);
      }
      return true;
    }).immediate();
    if(reviewed==='superseded')return res.status(409).json({error:'A newer submission exists. Reload and review the latest revision.'});
    if(!reviewed)return res.status(404).json({error:'Submission not found'});
    res.json({success:true});
  }catch{res.status(503).json({error:'Review could not be saved'});}
});

app.get('/api/progress', authenticate, (req: any, res) => {
  const progress = db.prepare('SELECT module_id, completed FROM progress WHERE user_id = ?').all(req.user.id);
  res.json({ progress });
});

app.post('/api/progress', authenticate, (req: any, res) => {
  const { module_id, completed } = req.body;
  if(!validModule(module_id) || typeof completed!=='boolean')return res.status(400).json({error:'Invalid progress update'});
  // Students cannot mark a module complete on their own: completion needs an approved project
  // submission (admin approval also records completion directly). Un-marking stays allowed.
  if (completed && req.user.role !== 'admin') {
    const approved = db.prepare("SELECT 1 FROM submissions WHERE user_id = ? AND module_id = ? AND status = 'approved' LIMIT 1").get(req.user.id, module_id);
    if (!approved) return res.status(403).json({ code: 'APPROVAL_REQUIRED', error: 'Modules are completed when your project submission is approved' });
  }
  const now = completed ? new Date().toISOString() : null;
  db.prepare('INSERT INTO progress (user_id, module_id, completed, completed_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, module_id) DO UPDATE SET completed = ?, completed_at = ?')
    .run(req.user.id, module_id, completed ? 1 : 0, now, completed ? 1 : 0, now);
  res.json({ success: true });
});

app.post('/api/contribute', authenticate, async (req: any, res) => {
  const stripe = getStripe();
  
  const origin = publicOrigin(process.env.APP_ORIGIN);
  if (!stripe || !origin || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(503).json({ error: 'Payments are not configured' });
  }
  if (req.headers.origin && req.headers.origin !== origin) return res.status(403).json({error:'Unexpected checkout origin'});

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: CONTRIBUTION_CURRENCY,
            product_data: {
              name: 'ShqipOps PRO Membership',
              description: 'Lifetime access to all DevOps modules and AI Tutor',
            },
            unit_amount: CONTRIBUTION_AMOUNT,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard?payment=cancelled`,
      client_reference_id: req.user.id.toString(),
      customer_email: req.user.email,
    });

    if (!session.id || !checkoutUrl(session.url)) throw new Error('Invalid checkout response');
    db.prepare('INSERT INTO checkout_receipts (id, user_id, amount, currency) VALUES (?, ?, ?, ?)')
      .run(session.id, req.user.id, CONTRIBUTION_AMOUNT, CONTRIBUTION_CURRENCY);
    res.json({ url: session.url });
  } catch (err: any) {
    console.error('Stripe error:', err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Receipt reads are local, authenticated and scoped to the owner; never query Stripe here.
app.get('/api/payments/:sessionId', authenticate, (req: any, res) => {
  const receipt = db.prepare('SELECT status FROM checkout_receipts WHERE id = ? AND user_id = ?')
    .get(req.params.sessionId, req.user.id) as any;
  if (!receipt) return res.status(404).json({error:'Payment receipt not found'});
  res.setHeader('Cache-Control','no-store');
  res.json({status:receipt.status, contributor:req.user.is_contributor === 1});
});

// System Health Check (Regression Test Endpoint)
// Ranking reads every completed module, so the result is kept for a minute.
const LEADERBOARD_TTL_MS = 60 * 1000;
let leaderboardCache: { rows: unknown[]; expiresAt: number } | null = null;
app.get('/api/leaderboard', (req, res) => {
  if (!leaderboardCache || leaderboardCache.expiresAt <= Date.now()) {
    const rows = db.prepare(`
      SELECT u.name, top.completed_count
      FROM (
        SELECT user_id, COUNT(*) AS completed_count FROM progress
        WHERE completed = 1 GROUP BY user_id ORDER BY completed_count DESC LIMIT 5
      ) top
      JOIN users u ON u.id = top.user_id
      ORDER BY top.completed_count DESC
    `).all();
    if (rows.length < 5) {
      rows.push(...db.prepare(`
        SELECT name, 0 AS completed_count FROM users
        WHERE id NOT IN (SELECT user_id FROM progress WHERE completed = 1) LIMIT ?
      `).all(5 - rows.length));
    }
    leaderboardCache = { rows, expiresAt: Date.now() + LEADERBOARD_TTL_MS };
  }
  res.json({ leaderboard: leaderboardCache.rows });
});

// Liveness check for the hosting platform: only whether the app can use its database.
// /api/health also fails on content problems, which a restart would not fix.
app.get('/healthz', (req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({ ok: true });
  } catch (e) {
    res.status(503).json({ ok: false });
  }
});

app.get('/api/health', async (req, res) => {
  const checks: any = {
    database: false,
    aiConfigured: !!process.env.GEMINI_API_KEY,
    aiVerified: false,
    stripe: !!process.env.STRIPE_SECRET_KEY,
    contentAudit: false,
    environment: process.env.NODE_ENV || 'development'
  };

  try {
    const userCount = db.prepare('SELECT count(*) as count FROM users').get() as any;
    checks.database = userCount.count >= 0;
  } catch (e) {
    checks.database = false;
  }

  // Simple Content Audit
  try {
    const lessonsFile = path.join(process.cwd(), 'src/data/lessons.ts');
    if (fs.existsSync(lessonsFile)) {
      const content = fs.readFileSync(lessonsFile, 'utf8');
      // Check for presence of both sq and en keys in objects
      const enCount = (content.match(/en:/g) || []).length;
      const sqCount = (content.match(/sq:/g) || []).length;
      checks.contentAudit = enCount > 0 && enCount === sqCount;
    }
  } catch (e) {
    checks.contentAudit = false;
  }

  const allOk = checks.database && checks.contentAudit;
  res.status(allOk ? 200 : 500).json(checks);
});

app.get('/api/chat/sessions/:moduleId', authenticate, (req: any, res) => {
  try {
    const sessions = db.prepare('SELECT * FROM chat_sessions WHERE user_id = ? AND module_id = ? ORDER BY created_at DESC')
      .all(req.user.id, req.params.moduleId) as any[];
    
    // Check if we need to auto-create a default session if there is unassociated history
    const legacyCount = db.prepare("SELECT COUNT(*) as count FROM chat_history WHERE user_id = ? AND module_id = ? AND (session_id IS NULL OR session_id = '')")
      .get(req.user.id, req.params.moduleId) as any;
    
    if (legacyCount && legacyCount.count > 0) {
      const hasDefault = sessions.some(s => s.id === 'default');
      if (!hasDefault) {
        db.prepare('INSERT INTO chat_sessions (id, user_id, module_id, title) VALUES (?, ?, ?, ?)')
          .run('default', req.user.id, req.params.moduleId, 'Biseda e Parë');
        sessions.push({
          id: 'default',
          user_id: req.user.id,
          module_id: req.params.moduleId,
          title: 'Biseda e Parë',
          created_at: new Date().toISOString()
        });
      }
      // Migrate legacy rows
      db.prepare("UPDATE chat_history SET session_id = 'default' WHERE user_id = ? AND module_id = ? AND (session_id IS NULL OR session_id = '')")
        .run(req.user.id, req.params.moduleId);
    }
    
    res.json({ sessions });
  } catch (err: any) {
    console.error('Failed to fetch sessions:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chat/sessions/:moduleId', authenticate, (req: any, res) => {
  try {
    const { title } = req.body;
    const { moduleId } = req.params;
    const sessionId = 'session_' + Math.random().toString(36).substring(2, 11);
    
    db.prepare('INSERT INTO chat_sessions (id, user_id, module_id, title) VALUES (?, ?, ?, ?)')
      .run(sessionId, req.user.id, moduleId, title || 'Bisedë e Re');
      
    res.json({ success: true, session: { id: sessionId, title: title || 'Bisedë e Re', created_at: new Date().toISOString() } });
  } catch (err: any) {
    console.error('Failed to create session:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/chat/sessions/:sessionId', authenticate, (req: any, res) => {
  try {
    const { sessionId } = req.params;
    db.prepare('DELETE FROM chat_sessions WHERE id = ? AND user_id = ?').run(sessionId, req.user.id);
    db.prepare('DELETE FROM chat_history WHERE session_id = ? AND user_id = ?').run(sessionId, req.user.id);
    res.json({ success: true });
  } catch (err: any) {
    console.error('Failed to delete session:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/chat/:moduleId', authenticate, (req: any, res) => {
  try {
    const { sessionId } = req.query;
    let history;
    
    if (sessionId) {
      history = db.prepare('SELECT role, content FROM chat_history WHERE user_id = ? AND module_id = ? AND session_id = ? ORDER BY created_at ASC')
        .all(req.user.id, req.params.moduleId, sessionId);
    } else {
      const latestSession = db.prepare('SELECT id FROM chat_sessions WHERE user_id = ? AND module_id = ? ORDER BY created_at DESC LIMIT 1')
        .get(req.user.id, req.params.moduleId) as any;
      
      if (latestSession) {
        history = db.prepare('SELECT role, content FROM chat_history WHERE user_id = ? AND module_id = ? AND session_id = ? ORDER BY created_at ASC')
          .all(req.user.id, req.params.moduleId, latestSession.id);
      } else {
        history = db.prepare("SELECT role, content FROM chat_history WHERE user_id = ? AND module_id = ? AND (session_id IS NULL OR session_id = '') ORDER BY created_at ASC")
          .all(req.user.id, req.params.moduleId);
      }
    }
    
    res.json({ history });
  } catch (err: any) {
    console.error('Failed to fetch chat history:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chat', authenticate, async (req: any, res) => {
  try {
    const { question, context, moduleId, sessionId } = req.body;
    if (typeof question !== 'string' || !question.trim() ||
        typeof moduleId !== 'string' || !moduleId.trim() ||
        (sessionId !== undefined && (typeof sessionId !== 'string' || (sessionId.length > 0 && !sessionId.trim()))) ||
        (context !== undefined && typeof context !== 'string')) {
      return res.status(400).json({ error: 'Invalid chat request' });
    }
    if(!validAiInput('chat',req.body))return res.status(400).json({error:'Invalid or oversized AI request'});
    if(sessionId && !db.prepare('SELECT id FROM chat_sessions WHERE id=? AND user_id=? AND module_id=?').get(sessionId,req.user.id,moduleId)) {
      return res.status(404).json({error:'Chat session not found'});
    }
    if(!reserveAi(req,res))return;
    let activeSessionId = sessionId;
    
    if (!activeSessionId) {
      const latestSession = db.prepare('SELECT id FROM chat_sessions WHERE user_id = ? AND module_id = ? ORDER BY created_at DESC LIMIT 1')
        .get(req.user.id, moduleId) as any;
      if (latestSession) {
        activeSessionId = latestSession.id;
      } else {
        activeSessionId = 'session_' + Math.random().toString(36).substring(2, 11);
        const words = question.split(' ').slice(0, 5).join(' ');
        const sessionTitle = words.length > 30 ? words.substring(0, 30) + '...' : words;
        db.prepare('INSERT INTO chat_sessions (id, user_id, module_id, title) VALUES (?, ?, ?, ?)')
          .run(activeSessionId, req.user.id, moduleId, sessionTitle || 'Mentorimi AI');
      }
    } else {
      const session = db.prepare('SELECT title FROM chat_sessions WHERE id = ? AND user_id = ? AND module_id = ?')
        .get(activeSessionId, req.user.id, moduleId) as any;
      if (!session) {
        return res.status(404).json({ error: 'Chat session not found' });
      }
      if (session.title === 'Bisedë e Re' || session.title === 'New Chat' || session.title === 'Mentorimi AI') {
        const words = question.split(' ').slice(0, 5).join(' ');
        const newTitle = words.length > 30 ? words.substring(0, 30) + '...' : words;
        db.prepare('UPDATE chat_sessions SET title = ? WHERE id = ? AND user_id = ? AND module_id = ?')
          .run(newTitle, activeSessionId, req.user.id, moduleId);
      }
    }
    
    const recentHistory = db.prepare('SELECT role, content FROM chat_history WHERE user_id = ? AND module_id = ? AND session_id = ? ORDER BY id DESC LIMIT 15')
      .all(req.user.id, moduleId, activeSessionId) as any[];
    let historyChars=0;
    const history=recentHistory.filter(row=>{const size=String(row.content).length;if(historyChars+size>8000)return false;historyChars+=size;return true;}).reverse();

    const answer = await askDevOpsGuru(question, context, history);

    db.transaction(()=>{
      const add=db.prepare('INSERT INTO chat_history (user_id, module_id, role, content, session_id) VALUES (?, ?, ?, ?, ?)');
      add.run(req.user.id,moduleId,'user',question,activeSessionId);
      add.run(req.user.id,moduleId,'assistant',answer,activeSessionId);
    })();

    res.json({ answer, sessionId: activeSessionId });
  } catch (err: any) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

app.post('/api/terminal', authenticate, aiGate('terminal'), async (req: any, res) => {
  try {
    const { command, history } = req.body;
    const output = await simulateTerminal(command, history);
    res.json({ output });
  } catch (err: any) {
    console.error('Terminal error:', err);
    res.status(500).json({ error: 'Failed to simulate terminal' });
  }
});

app.post('/api/ai/explain-command', authenticate, aiGate('explain'), async (req: any, res) => {
  try {
    const { command, output, language } = req.body;
    const explanation = await explainCommand(command, output, language);
    res.json({ explanation });
  } catch (err: any) {
    console.error('Explain Command error:', err);
    res.status(500).json({ error: 'Failed to explain command' });
  }
});

app.post('/api/ai/review-submission', authenticate, aiGate('review'), async (req: any, res) => {
  try {
    const { moduleTitle, explanation, terminalOutput, githubUrl } = req.body;
    const review = await reviewSubmission(moduleTitle, explanation, terminalOutput, githubUrl);
    res.json({ review });
  } catch (err: any) {
    console.error('Review Submission error:', err);
    res.status(500).json({ error: 'Failed to perform AI review' });
  }
});

app.post('/api/ai/quiz', authenticate, aiGate('quiz'), async (req: any, res) => {
  try {
    const { moduleTitle, topic, language } = req.body;
    const quiz = await generateQuiz(moduleTitle, topic, language);
    res.json({ quiz });
  } catch (err: any) {
    console.error('Generate Quiz error:', err);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

app.post('/api/ai/roadmap', authenticate, aiGate('roadmap'), async (req: any, res) => {
  try {
    const { completedModules, targetGoal, language } = req.body;
    const roadmap = await generateRoadmap(completedModules || [], targetGoal || 'DevOps Engineer', language);
    res.json({ roadmap });
  } catch (err: any) {
    console.error('Generate Roadmap error:', err);
    res.status(500).json({ error: 'Failed to generate roadmap' });
  }
});

app.get('/api/ai/usage', authenticate, (req:any,res) => {
  try {res.setHeader('Cache-Control','no-store');res.json(aiBudget.usage(req.user.id));}
  catch {res.status(503).json({error:'AI usage is unavailable'});}
});

// Webhook to handle successful payments
app.post('/api/webhook', (req, res) => {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) return res.status(503).send('Payments are not configured');
  
  const sig = req.headers['stripe-signature'];
  if (typeof sig !== 'string' || !Buffer.isBuffer(req.body)) {
    return res.status(400).send('Invalid webhook request');
  }
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    return res.status(400).send('Invalid webhook signature');
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const receipt = typeof session.id === 'string' ? db.prepare('SELECT * FROM checkout_receipts WHERE id = ?').get(session.id) : null;
    // A paid event may arrive before the Checkout create response is recorded.
    // Request delivery retry instead of acknowledging and losing that payment.
    if (!receipt && session.mode === 'payment' && session.payment_status === 'paid') {
      return res.status(503).json({error:'Payment receipt is not available yet'});
    }
    if (matchesPayment(session, receipt)) {
      db.transaction(() => {
        const changed = db.prepare("UPDATE checkout_receipts SET status = 'paid', paid_event_id = ? WHERE id = ? AND status = 'pending'")
          .run(event.id, session.id);
        if (changed.changes) db.prepare('UPDATE users SET is_contributor = 1 WHERE id = ?').run((receipt as any).user_id);
      })();
    }
  }

  res.json({received: true});
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist', 'client');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // On deploy or restart, let in-flight requests finish, then close the database cleanly.
  const shutdown = () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
