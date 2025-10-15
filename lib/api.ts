const base = process.env.NEXT_PUBLIC_API_BASE_URL as string;
function getToken(): string | null { if (typeof window==='undefined') return null; return localStorage.getItem('token'); }
export async function apiLogin(username: string, password: string) {
  const resp = await fetch(`${base}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username, password }) });
  if (!resp.ok) throw new Error(await resp.text());
  const data = await resp.json(); localStorage.setItem('token', data.access_token); return true;
}
async function authFetch(path: string, init?: RequestInit) {
  const token = getToken(); if (!token) throw new Error('Não autenticado');
  const headers = { ...(init?.headers||{}), Authorization: `Bearer ${token}` } as any;
  const resp = await fetch(`${base}${path}`, { ...init, headers }); if (!resp.ok) throw new Error(await resp.text()); return resp.json();
}
export const apiGet = (path: string, params?: Record<string,string>) => { const qs = params ? '?' + new URLSearchParams(params).toString() : ''; return authFetch(`${path}${qs}`); };
export const apiPost = (path: string, body: any) => authFetch(path, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
export const apiPut  = (path: string, body: any) => authFetch(path, { method:'PUT',  headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
export const apiDelete = (path: string) => authFetch(path, { method:'DELETE' });
export const apiLogout = () => localStorage.removeItem('token');
