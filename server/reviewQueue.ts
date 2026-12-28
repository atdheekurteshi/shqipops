export const REVIEW_LIST_LIMIT = 200;
const COLUMNS = `SELECT s.*, u.name as user_name, u.email as user_email FROM submissions s JOIN users u ON s.user_id = u.id`;

/** Projects waiting for review come first, then the reviewed ones, newest first. Sending every submission at once would run the server out of memory. */
export function reviewQueue(db: any) {
  const waiting = db.prepare(`${COLUMNS} WHERE s.status = 'submitted' ORDER BY s.id DESC LIMIT ?`).all(REVIEW_LIST_LIMIT);
  const reviewed = db.prepare(`${COLUMNS} WHERE s.status <> 'submitted' ORDER BY s.id DESC LIMIT ?`).all(REVIEW_LIST_LIMIT - waiting.length);
  return { submissions: [...waiting, ...reviewed], waiting: db.prepare("SELECT COUNT(*) AS n FROM submissions WHERE status = 'submitted'").get().n };
}
