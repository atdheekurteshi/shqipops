// Fills an empty ShqipOps database with a given number of accounts and typical activity.
// Usage: node loadtest/seed.mjs <database file> <accounts>
import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';

export const PASSWORD = 'Load-test-password-1';
export const emailOf = id => `learner${id}@example.invalid`;

export function seed(file, accounts) {
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = OFF');
  const password = bcrypt.hashSync(PASSWORD, 10);
  const user = db.prepare('INSERT INTO users (id, name, email, password, last_login_date) VALUES (?, ?, ?, ?, ?)');
  const progress = db.prepare('INSERT INTO progress (user_id, module_id, completed, completed_at) VALUES (?, ?, 1, ?)');
  const submission = db.prepare("INSERT INTO submissions (user_id, module_id, github_url, explanation, terminal_output, status) VALUES (?, ?, 'https://github.com/example/lab', ?, ?, ?)");
  const session = db.prepare('INSERT INTO chat_sessions (id, user_id, module_id, title) VALUES (?, ?, ?, ?)');
  const message = db.prepare('INSERT INTO chat_history (user_id, module_id, role, content, session_id) VALUES (?, ?, ?, ?, ?)');
  const explanation = 'I built the pipeline and checked every stage. '.repeat(8);
  const output = 'Successfully built and pushed the image.\n'.repeat(8);
  const now = new Date().toISOString();
  db.transaction(() => {
    for (let id = 1; id <= accounts; id++) {
      user.run(id, `Learner ${id}`, emailOf(id), password, now.slice(0, 10));
      // Half of the accounts finished 1 to 5 modules. Every submission here belongs to a real module.
      const done = id % 2 ? 0 : 1 + (id / 2) % 5;
      for (let m = 1; m <= done; m++) {
        progress.run(id, `mod-${m}`, now);
        submission.run(id, `mod-${m}`, explanation, output, 'approved');
      }
      if (id % 10 === 0) submission.run(id, `mod-${done + 1}`, explanation, output, 'submitted');
      if (id % 5 === 0) {
        session.run(`seed_${id}`, id, 'mod-1', 'What is Docker?');
        for (let i = 0; i < 4; i++) message.run(id, 'mod-1', i % 2 ? 'assistant' : 'user', explanation, `seed_${id}`);
      }
    }
  })();
  db.pragma('wal_checkpoint(TRUNCATE)');
  db.close();
}

if (process.argv[1]?.endsWith('seed.mjs')) seed(process.argv[2], Number(process.argv[3]));
