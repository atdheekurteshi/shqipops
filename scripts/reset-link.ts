// Print a one-time password reset link for an account, for when email sending is not set up.
// Usage: npm run reset-link -- user@example.com
// Check that the person asking owns the account before you send them the link.
import Database from 'better-sqlite3';
import { createPasswordResets, resetLink } from '../server/passwordReset';
import { publicOrigin } from '../server/paymentPolicy';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error('Usage: npm run reset-link -- <email>');
  process.exit(1);
}
const origin = publicOrigin(process.env.APP_ORIGIN);
if (!origin) {
  console.error('Set APP_ORIGIN to the public address of the app, such as https://shqipops.com');
  process.exit(1);
}
const db = new Database(process.env.DB_PATH || 'devops.db', { fileMustExist: true });
db.pragma('busy_timeout = 5000');
const user = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(email) as { id: number } | undefined;
if (!user) {
  console.error(`No account found for ${email}.`);
  process.exit(1);
}
console.log(`This link works once, for one hour:\n${resetLink(origin, createPasswordResets(db).issue(user.id, true)!)}`);
