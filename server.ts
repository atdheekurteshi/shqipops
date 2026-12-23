import express from 'express';
import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import Stripe from 'stripe';
import crypto from 'crypto';
import { askDevOpsGuru, simulateTerminal, getGeminiClient, explainCommand, reviewSubmission, generateQuiz, generateRoadmap } from './src/services/geminiService';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// JWT secret: required in production. In development a random per-process secret is used
// (sessions reset on restart) so nobody can forge tokens with a known default.
const JWT_SECRET: string = (() => {
  const fromEnv = process.env.JWT_SECRET;
  if (fromEnv && fromEnv.length >= 32) return fromEnv;
  if (IS_PRODUCTION) {
    console.error('FATAL: JWT_SECRET must be set to a random string of at least 32 characters in production.');
    process.exit(1);
  }
  console.warn('WARNING: JWT_SECRET is missing or shorter than 32 characters. Using a random secret for this dev process.');
  return crypto.randomBytes(48).toString('hex');
})();

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;
// Used so that a login for an unknown email takes as long as a wrong password.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), 10);

// Behind a reverse proxy (Render, Fly, Nginx...) set TRUST_PROXY=1 so rate limiting sees real client IPs.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
app.use(cookieParser());

// Database setup
const db = new Database(process.env.DB_PATH || 'devops.db');
// WAL is required by Litestream, which streams the database to off-site storage (see DEPLOY.md).
// busy_timeout makes writes wait for its short checkpoint locks instead of failing.
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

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
// Admin roles are no longer granted by hardcoded emails. Existing admins keep their role in the
// database; to grant admin to another account run: npm run set-admin -- user@example.com

// Stripe setup
let stripeClient: Stripe | null = null;
function getStripe() {
  if (!stripeClient && process.env.STRIPE_SECRET_KEY) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}

// Stripe webhook: must be registered before express.json() so the raw body is available
// for signature verification.
app.post('/api/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    console.error('Stripe webhook received but STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET is not configured');
    return res.status(503).send('Stripe not configured');
  }

  const sig = req.headers['stripe-signature'];
  if (!sig || Array.isArray(sig)) return res.status(400).send('Missing Stripe signature');

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    console.error('Stripe webhook signature verification failed:', err.message);
    return res.status(400).send('Webhook signature verification failed');
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = Number(session.client_reference_id);
    if (session.payment_status === 'paid' && Number.isInteger(userId) && userId > 0) {
      db.prepare('UPDATE users SET is_contributor = 1 WHERE id = ?').run(userId);
      console.log(`PRO unlocked for user ${userId} (checkout session ${session.id})`);
    }
  }

  res.json({ received: true });
});

app.use(express.json({ limit: '1mb' }));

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
const authRateLimit = rateLimit(10, 15 * 60 * 1000);

function issueSession(res: any, user: { id: number; email: string; name: string }) {
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  return token;
}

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
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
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
app.post('/api/auth/register', authRateLimit, (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  if (name.length > 100) {
    return res.status(400).json({ error: 'Name is too long' });
  }
  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Invalid email address' });
  }
  if (password.length < MIN_PASSWORD_LENGTH || password.length > 128) {
    return res.status(400).json({ error: `Password must be between ${MIN_PASSWORD_LENGTH} and 128 characters` });
  }

  const existing = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  try {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const info = db.prepare("INSERT INTO users (name, email, password, role, is_contributor) VALUES (?, ?, ?, 'student', 0)")
      .run(name, email, hashedPassword);
    const userId = Number(info.lastInsertRowid);
    const token = issueSession(res, { id: userId, email, name });
    res.json({ success: true, token, user: { id: userId, name, email, role: 'student', is_contributor: 0 } });
  } catch (err: any) {
    console.error('Registration failed:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', authRateLimit, (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(email) as any;
  const passwordOk = bcrypt.compareSync(password, user?.password || DUMMY_PASSWORD_HASH);

  if (!user || !passwordOk) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = issueSession(res, user);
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
  const submissions = db.prepare('SELECT * FROM submissions WHERE user_id = ?').all(req.user.id);
  res.json({ submissions });
});

app.post('/api/submissions', authenticate, (req: any, res) => {
  const { module_id, github_url, screenshot_url, explanation, terminal_output } = req.body;
  
  const stmt = db.prepare(`
    INSERT INTO submissions (user_id, module_id, github_url, screenshot_url, explanation, terminal_output)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(req.user.id, module_id, github_url, screenshot_url, explanation, terminal_output);
  res.json({ success: true });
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
  const { status, admin_feedback } = req.body;
  const { id } = req.params;
  if (!['submitted', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  
  const stmt = db.prepare(`
    UPDATE submissions 
    SET status = ?, admin_feedback = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `);
  
  stmt.run(status, admin_feedback, id);
  
  // If approved, automatically update progress
  if (status === 'approved') {
    const sub = db.prepare('SELECT user_id, module_id FROM submissions WHERE id = ?').get(id) as any;
    if (sub) {
      const now = new Date().toISOString();
      db.prepare('INSERT INTO progress (user_id, module_id, completed, completed_at) VALUES (?, ?, 1, ?) ON CONFLICT(user_id, module_id) DO UPDATE SET completed = 1, completed_at = ?')
        .run(sub.user_id, sub.module_id, now, now);
    }
  }
  
  res.json({ success: true });
});

app.get('/api/progress', authenticate, (req: any, res) => {
  const progress = db.prepare('SELECT module_id, completed FROM progress WHERE user_id = ?').all(req.user.id);
  res.json({ progress });
});

// Module completion is granted only when an admin approves the module's project submission
// (see /api/admin/submissions/:id/review). Students can no longer mark modules complete themselves.
app.post('/api/progress', authenticate, (req: any, res) => {
  res.status(403).json({ error: 'Modules are completed when your project submission is approved' });
});

app.post('/api/contribute', authenticate, async (req: any, res) => {
  const stripe = getStripe();
  
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    console.error('Checkout requested but STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET is not configured');
    return res.status(503).json({ error: 'Payments are temporarily unavailable' });
  }
  if (req.user.is_contributor) {
    return res.status(400).json({ error: 'You already have PRO' });
  }
  const appUrl = (process.env.APP_URL || req.headers.origin || '').replace(/\/$/, '');

  try {
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'ShqipOps PRO Membership',
              description: 'Lifetime access to all DevOps modules and AI Tutor',
            },
            unit_amount: 1900, // $19.00
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${appUrl}/dashboard?payment=success`,
      cancel_url: `${appUrl}/dashboard?payment=cancelled`,
      client_reference_id: req.user.id.toString(),
      customer_email: req.user.email,
    });

    res.json({ url: session.url });
  } catch (err: any) {
    console.error('Stripe error:', err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// System Health Check (Regression Test Endpoint)
app.get('/api/leaderboard', (req, res) => {
  const leaderboard = db.prepare(`
    SELECT u.name, COUNT(p.module_id) as completed_count
    FROM users u
    LEFT JOIN progress p ON u.id = p.user_id AND p.completed = 1
    GROUP BY u.id
    ORDER BY completed_count DESC
    LIMIT 5
  `).all();
  res.json({ leaderboard });
});

// Liveness check for the hosting platform. Called every few seconds, so it only touches the
// database; /api/health also calls Gemini, which costs money on every request.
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
    ai: false,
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

  try {
    const ai = getGeminiClient();
    if (ai) {
      // Small test call
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: "health check"
      });
      checks.ai = !!response.text;
    }
  } catch (e) {
    checks.ai = false;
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

  const allOk = checks.database && checks.ai && checks.contentAudit;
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
      const session = db.prepare('SELECT title FROM chat_sessions WHERE id = ? AND user_id = ?').get(activeSessionId, req.user.id) as any;
      if (session && (session.title === 'Bisedë e Re' || session.title === 'New Chat' || session.title === 'Mentorimi AI')) {
        const words = question.split(' ').slice(0, 5).join(' ');
        const newTitle = words.length > 30 ? words.substring(0, 30) + '...' : words;
        db.prepare('UPDATE chat_sessions SET title = ? WHERE id = ? AND user_id = ?').run(newTitle, activeSessionId, req.user.id);
      }
    }
    
    db.prepare('INSERT INTO chat_history (user_id, module_id, role, content, session_id) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, moduleId, 'user', question, activeSessionId);

    const history = db.prepare('SELECT role, content FROM chat_history WHERE user_id = ? AND module_id = ? AND session_id = ? ORDER BY created_at ASC LIMIT 15')
      .all(req.user.id, moduleId, activeSessionId);

    const answer = await askDevOpsGuru(question, context, history);

    db.prepare('INSERT INTO chat_history (user_id, module_id, role, content, session_id) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, moduleId, 'assistant', answer, activeSessionId);

    res.json({ answer, sessionId: activeSessionId });
  } catch (err: any) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

app.post('/api/terminal', authenticate, async (req: any, res) => {
  try {
    const { command, history } = req.body;
    const output = await simulateTerminal(command, history);
    res.json({ output });
  } catch (err: any) {
    console.error('Terminal error:', err);
    res.status(500).json({ error: 'Failed to simulate terminal' });
  }
});

app.post('/api/ai/explain-command', authenticate, async (req: any, res) => {
  try {
    const { command, output, language } = req.body;
    const explanation = await explainCommand(command, output, language);
    res.json({ explanation });
  } catch (err: any) {
    console.error('Explain Command error:', err);
    res.status(500).json({ error: 'Failed to explain command' });
  }
});

app.post('/api/ai/review-submission', authenticate, async (req: any, res) => {
  try {
    const { moduleTitle, explanation, terminalOutput, githubUrl } = req.body;
    const review = await reviewSubmission(moduleTitle, explanation, terminalOutput, githubUrl);
    res.json({ review });
  } catch (err: any) {
    console.error('Review Submission error:', err);
    res.status(500).json({ error: 'Failed to perform AI review' });
  }
});

app.post('/api/ai/quiz', authenticate, async (req: any, res) => {
  try {
    const { moduleTitle, topic, language } = req.body;
    const quiz = await generateQuiz(moduleTitle, topic, language);
    res.json({ quiz });
  } catch (err: any) {
    console.error('Generate Quiz error:', err);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

app.post('/api/ai/roadmap', authenticate, async (req: any, res) => {
  if (!req.user.is_contributor) {
    return res.status(403).json({ error: 'PRO membership required' });
  }
  try {
    const { completedModules, targetGoal, language } = req.body;
    const roadmap = await generateRoadmap(completedModules || [], targetGoal || 'DevOps Engineer', language);
    res.json({ roadmap });
  } catch (err: any) {
    console.error('Generate Roadmap error:', err);
    res.status(500).json({ error: 'Failed to generate roadmap' });
  }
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
