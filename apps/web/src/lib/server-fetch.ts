import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { API_URL } from './api';

export async function serverFetch(path: string, currentPage: string)  {
  const cookieStore = await cookies();

  const res = await fetch(`${API_URL}${path}`, {
    headers: { cookie: cookieStore.toString() },
  });

  if (res.status === 401) redirect(`/refresh?from=${currentPage}`);
  if (!res.ok) throw new Error(`API answered ${res.status} for ${path}`);

  return res;
}