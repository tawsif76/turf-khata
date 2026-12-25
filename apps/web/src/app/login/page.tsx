import { API_URL } from '@/lib/api';
import { Suspense } from 'react';
import styles from './login.module.css';

async function LoginError({ searchParams }: PageProps<'/login'>) {
  const { error } = await searchParams;
  if (!error) return null;

  return (
    <p role="alert" className={styles.error}>
      Google sign-in didn&apos;t work. Try again.
    </p>
  );
}

export default function LoginPage(props: PageProps<'/login'>) {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Turf Khata</h1>
      <p className={styles.text}>Track who still owes for turf games.</p>
      <a href={`${API_URL}/auth/google`} className={styles.button}>
        Continue with Google
      </a>
      <Suspense>
        <LoginError {...props} />
      </Suspense>
    </main>
  );
}