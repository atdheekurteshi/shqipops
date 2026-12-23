export type PaymentStatus = 'pending' | 'paid';
export async function readPaymentStatus(sessionId: string, request: typeof fetch, signal?: AbortSignal) {
  if (!/^cs_[a-zA-Z0-9_]{1,240}$/.test(sessionId)) throw new Error('Payment could not be verified.');
  const response = await request(`/api/payments/${encodeURIComponent(sessionId)}`,{signal});
  if(!response.ok)throw new Error('Payment could not be verified. Please check again later.');
  const data=await response.json();
  if(!data || !['pending','paid'].includes(data.status) || typeof data.contributor!=='boolean') throw new Error('Payment could not be verified.');
  return {status: data.status as PaymentStatus, verified: data.status==='paid' && data.contributor};
}
