'use client';

import { clientFetch } from '@/lib/client-fetch';
import { createPlayerSchema } from '@khata/shared';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import styles from './add-player-form.module.css';

export function AddPlayerForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const result = createPlayerSchema.safeParse({ name });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setSaving(true);
    try {
      const res = await clientFetch('/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      });
      
      if (res.status === 401) {
        router.replace('/login');
        return;
      }
      if (!res.ok) {
        const body = await res.json();
        setError(String(body.message));
        return;
      }

      setName('');
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label htmlFor="name" className={styles.label}>Name</label>
      <div className={styles.row}>
        <input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Rafi"
          className={styles.input}
        />
        <button disabled={saving} className={styles.button}>
          {saving ? 'Adding…' : 'Add player'}
        </button>
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </form>
  );
}