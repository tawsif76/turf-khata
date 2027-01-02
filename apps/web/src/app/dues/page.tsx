import { PageShell } from '@/components/page-shell';
import { serverFetch } from '@/lib/server-fetch';
import type { DuesSummary } from '@khata/shared';
import { Suspense } from 'react';
import styles from './dues.module.css';
import { MarkPaidButton } from './mark-paid-button';

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
}

async function DuesList() {
  const res = await serverFetch('/dues', '/dues');
  const { total, players }: DuesSummary = await res.json();
  if (players.length === 0) return <p>Nobody owes you anything.</p>;

  return (
    <>
      <p className={styles.total}>Total owed: ৳{total}</p>
      {players.map((player) => (
        <section key={player.playerId} className={styles.player}>
          <h2 className={styles.name}>
            <span>{player.name}</span>
            <span className={styles.owed}>৳{player.owed}</span>
          </h2>
          <ul className={styles.list}>
            {player.dues.map((due) => (
              <li key={due.id} className={styles.due}>
                <div className={styles.details}>
                  <p className={styles.turf}>{due.turfName}</p>
                  <p className={styles.date}>
                    {formatDate(due.playedAt)} · ৳{due.fee}
                  </p>
                </div>
                <MarkPaidButton
                  id={due.id}
                  description={`${player.name}, ${due.turfName}, ৳${due.fee}`}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

export default function DuesPage() {
  return (
    <PageShell currentPage="/dues" title="Dues">
      <Suspense fallback={<p>Loading dues…</p>}>
        <DuesList />
      </Suspense>
    </PageShell>
  );
}