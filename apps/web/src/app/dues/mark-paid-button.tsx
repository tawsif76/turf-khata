'use client';

import { clientFetch } from '@/lib/client-fetch';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styles from './mark-paid-button.module.css';

type Props = {
  id: number;
  description: string;
};

export function MarkPaidButton({ id, description }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    if (!confirm(`Mark as paid? ${description}`)) return;

    setFailed(false);
    setSaving(true);
    try {
      const res = await clientFetch(`/dues/${id}/paid`, { method: 'PATCH' });

      if (res.status === 401) {
        router.replace('/login');
        return;
      }
      // 404 means it is already paid, so the list only needs a refresh
      if (!res.ok && res.status !== 404) throw new Error('Mark paid failed');

      router.refresh();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <button
        onClick={handleClick}
        disabled={saving}
        aria-label={`Mark paid: ${description}`}
        className={styles.button}
      >
        {saving ? 'Saving…' : 'Mark paid'}
      </button>
      {failed && <p role="alert" className={styles.error}>Didn&apos;t save. Try again.</p>}
    </div>
  );
}