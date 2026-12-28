import crypto from 'crypto';
import { hashPassword } from './passwords';

const LIFETIME_MS = 60 * 60 * 1000;
const RESEND_AFTER_MS = 2 * 60 * 1000;
const hash = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

export const validPassword = (value: unknown): value is string => typeof value === 'string' && value.length >= 8 && value.length <= 128;

// Reset links work once and expire. Only a hash is stored, so a copy of the database cannot be used to reset anyone.
export function createPasswordResets(db: any, now: () => number = Date.now) {
  db.exec(`CREATE TABLE IF NOT EXISTS password_resets (
    token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)`);
  return {
    /** Returns a new token, or null when one was issued moments ago (so nobody can flood an inbox). */
    issue(userId: number, force = false): string | null {
      const at = now();
      db.prepare('DELETE FROM password_resets WHERE expires_at <= ?').run(at);
      if (!force && db.prepare('SELECT 1 FROM password_resets WHERE user_id = ? AND created_at > ?').get(userId, at - RESEND_AFTER_MS)) return null;
      const token = crypto.randomBytes(32).toString('base64url');
      db.prepare('INSERT INTO password_resets (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(hash(token), userId, at, at + LIFETIME_MS);
      return token;
    },
    /** Changes the password, uses up every open link of the account, and signs out all of its sessions. */
    async redeem(token: unknown, password: string): Promise<boolean> {
      if (typeof token !== 'string' || token.length > 200) return false;
      const find = db.prepare('SELECT user_id FROM password_resets WHERE token_hash = ? AND expires_at > ?');
      if (!find.get(hash(token), now())) return false;
      const hashed = await hashPassword(password);
      return db.transaction(() => {
        const row = find.get(hash(token), now());
        if (!row) return false;
        db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(row.user_id);
        return db.prepare('UPDATE users SET password = ?, token_version = token_version + 1 WHERE id = ?').run(hashed, row.user_id).changes === 1;
      }).immediate();
    },
  };
}

export const resetLink = (origin: string, token: string) => `${origin}/reset-password#token=${token}`;
