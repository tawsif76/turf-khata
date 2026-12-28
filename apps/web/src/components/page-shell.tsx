import { pages } from '@/lib/pages';
import Link from 'next/link';
import { Suspense, type ReactNode } from 'react';
import styles from './page-shell.module.css';
import { UserBar } from './user-bar';

type Props = {
  currentPage: string;
  title: string;
  children: ReactNode;
};

export function PageShell({ currentPage, title, children }: Props) {
  return (
    <main className={styles.page}>
      <Suspense fallback={<p>Loading…</p>}>
        <UserBar currentPage={currentPage} />
      </Suspense>
      <nav className={styles.nav}>
        {pages.map((page) => (
          <Link
            key={page.path}
            href={page.path}
            aria-current={page.path === currentPage ? 'page' : undefined}
            className={styles.link}
          >
            {page.label}
          </Link>
        ))}
      </nav>
      <h1 className={styles.title}>{title}</h1>
      {children}
    </main>
  );
}