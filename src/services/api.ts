export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const token = localStorage.getItem('shqipops_token');
  const url = typeof input === 'string' ? input : (input && 'url' in input ? (input as any).url : '');

  const headers = new Headers(init?.headers);
  if (token && typeof url === 'string' && url.includes('/api/')) {
    if (!headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const modifiedInit: RequestInit = {
    ...init,
    headers: headers,
  };

  const response = await fetch(input, modifiedInit);

  // If this was a successful login or registration, extract and save the token
  if (typeof url === 'string' && (url.endsWith('/api/auth/login') || url.endsWith('/api/auth/register'))) {
    if (response.ok) {
      try {
        const clonedResponse = response.clone();
        const data = await clonedResponse.json();
        if (data && data.token) {
          localStorage.setItem('shqipops_token', data.token);
        }
      } catch (e) {
        console.error('Failed to parse hybrid token:', e);
      }
    }
  }

  // Clear token on logout
  if (typeof url === 'string' && url.endsWith('/api/auth/logout')) {
    if (response.ok) {
      localStorage.removeItem('shqipops_token');
    }
  }

  // Clear token on any authenticated request returning 401
  if (response.status === 401 && typeof url === 'string' && url.includes('/api/') && !url.endsWith('/api/auth/login')) {
    localStorage.removeItem('shqipops_token');
  }

  return response;
}
