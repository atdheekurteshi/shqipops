export const CONTRIBUTION_AMOUNT = 1900;
export const CONTRIBUTION_CURRENCY = 'usd';
export function publicOrigin(value: string | undefined): string | null {
  try {
    const u = new URL(value ?? '');
    if (u.username || u.password || u.search || u.hash || (u.pathname !== '/' && u.pathname !== '')) return null;
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(u.hostname))) return null;
    return u.origin;
  } catch { return null; }
}
export function checkoutUrl(value: unknown): value is string {
  if(typeof value !== 'string')return false;
  try {const u=new URL(value);return u.protocol==='https:' && u.hostname==='checkout.stripe.com' && !u.username && !u.password && !u.port;}catch{return false;}
}
export function matchesPayment(session: any, record: any): boolean {
  return !!record && typeof session?.id==='string' && session.id===record.id && session.mode==='payment' &&
    session.payment_status==='paid' && session.client_reference_id===String(record.user_id) &&
    session.amount_total===record.amount && session.currency===record.currency;
}
