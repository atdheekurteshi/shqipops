// Grant or revoke the admin role for an existing account.
// Usage: npm run set-admin -- user@example.com          (grant)
//        npm run set-admin -- user@example.com --revoke (revoke)
import Database from 'better-sqlite3';

const email = process.argv[2]?.trim().toLowerCase();
const revoke = process.argv.includes('--revoke');

if (!email || email.startsWith('--')) {
  console.error('Usage: npm run set-admin -- <email> [--revoke]');
  process.exit(1);
}

const db = new Database(process.env.DB_PATH || 'devops.db');
const role = revoke ? 'student' : 'admin';
const result = db.prepare('UPDATE users SET role = ? WHERE lower(email) = ?').run(role, email);

if (result.changes === 0) {
  console.error(`No account found for ${email}. Register it in the app first.`);
  process.exit(1);
}
console.log(`${email} is now ${role}.`);
