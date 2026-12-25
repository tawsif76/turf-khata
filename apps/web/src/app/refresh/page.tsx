'use client';

import { refreshSession } from '@/lib/client-fetch';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function RefreshPage() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    refreshSession()
      .then((refreshed) => router.replace(refreshed ? '/players' : '/login'))
      .catch(() => setFailed(true));
  }, [router]);

  if (failed) return <p role="alert">Couldn&apos;t reach the server. Reload to try again.</p>;
  return <p>Loading…</p>;
}