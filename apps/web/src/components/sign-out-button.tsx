'use client';

import { clientFetch } from '@/lib/client-fetch';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styles from './user-bar.module.css';

export function SignOutButton() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setFailed(false);
    try {
      const res = await clientFetch('/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error('Sign out failed');
      router.replace('/login');
    } catch {
      setFailed(true);
    }
  }

  return (
    <button onClick={handleClick} className={styles.button}>
      {failed ? "Couldn't sign out. Try again" : 'Sign out'}
    </button>
  );
}