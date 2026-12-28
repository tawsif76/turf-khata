'use client';

import { refreshSession } from '@/lib/client-fetch';
import { pages } from '@/lib/pages';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function Refresh() {
  const router = useRouter();
  const from = useSearchParams().get('from');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const page = pages.find((page) => page.path === from) ?? pages[0];

    refreshSession()
      .then((refreshed) => router.replace(refreshed ? page.path : '/login'))
      .catch(() => setFailed(true));
  }, [router, from]);

  if (failed) return <p role="alert">Couldn&apos;t reach the server. Reload to try again.</p>;
  return <p>Refreshing…</p>;
}

export default function RefreshPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Refresh />
    </Suspense>
  );
}