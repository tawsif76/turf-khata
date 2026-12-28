import { serverFetch } from '@/lib/server-fetch';
import type { User } from '@khata/shared';
import { SignOutButton } from './sign-out-button';
import styles from './user-bar.module.css';

export async function UserBar({ currentPage }: { currentPage: string }) {
  const res = await serverFetch('/auth/me', currentPage);
  const user: User = await res.json();

  return (
    <div className={styles.bar}>
      <span className={styles.name}>{user.name}</span>
      <SignOutButton />
    </div>
  );
}