// Everything the app stores about one person, in one place, so that export and deletion cover the same tables.
const OWNED_TABLES = ['progress', 'submissions', 'submission_requests', 'chat_history', 'chat_sessions', 'password_resets'];

export function exportAccount(db: any, userId: number) {
  const rows = (sql: string) => db.prepare(sql).all(userId);
  return {
    exported_at: new Date().toISOString(),
    account: db.prepare('SELECT id, name, email, role, is_contributor, current_streak, last_login_date, created_at FROM users WHERE id = ?').get(userId),
    progress: rows('SELECT module_id, completed, completed_at FROM progress WHERE user_id = ?'),
    submissions: rows('SELECT id, module_id, github_url, screenshot_url, explanation, terminal_output, status, admin_feedback, created_at, updated_at FROM submissions WHERE user_id = ? ORDER BY id'),
    chat_sessions: rows('SELECT id, module_id, title, created_at FROM chat_sessions WHERE user_id = ? ORDER BY created_at'),
    chat_messages: rows('SELECT session_id, module_id, role, content, created_at FROM chat_history WHERE user_id = ? ORDER BY id'),
    payments: rows('SELECT id, amount, currency, status, created_at FROM checkout_receipts WHERE user_id = ? ORDER BY created_at'),
    ai_usage: db.prepare("SELECT day, attempts FROM ai_usage_daily WHERE scope = 'user' AND subject = ? ORDER BY day").all(String(userId)),
  };
}

/** Payment receipts stay for bookkeeping. They hold an account number and an amount, no name or email. */
export function deleteAccount(db: any, userId: number): 'deleted' | 'last_admin' {
  return db.transaction(() => {
    const user = db.prepare('SELECT role FROM users WHERE id = ?').get(userId);
    if (user?.role === 'admin' && db.prepare("SELECT COUNT(*) AS admins FROM users WHERE role = 'admin'").get().admins === 1) return 'last_admin';
    for (const table of OWNED_TABLES) db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId);
    db.prepare("DELETE FROM ai_usage_daily WHERE scope = 'user' AND subject = ?").run(String(userId));
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);
    return 'deleted';
  }).immediate();
}
