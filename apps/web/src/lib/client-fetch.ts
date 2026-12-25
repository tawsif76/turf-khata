import { API_URL } from './api';

let refreshing: Promise<boolean> | null = null;

export function refreshSession() {
  refreshing ??= fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  })
    .then((res) => res.ok)
    .finally(() => {
      refreshing = null;
    });

  return refreshing;
}

export async function clientFetch(path: string, options: RequestInit = {}) {
  const send = () =>
    fetch(`${API_URL}${path}`, { ...options, credentials: 'include' });

  const res = await send();
  if (res.status !== 401) return res;

  const refreshed = await refreshSession();
  return refreshed ? send() : res;
}