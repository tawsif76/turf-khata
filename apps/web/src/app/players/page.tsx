import { PageShell } from '@/components/page-shell';
import { serverFetch } from '@/lib/server-fetch';
import type { Player } from '@khata/shared';
import { Suspense } from 'react';
import { AddPlayerForm } from './add-player-form';
import styles from './players.module.css';

async function PlayerList() {
  const res = await serverFetch('/players', '/players');
  const players: Player[] = await res.json();
  if (players.length === 0) return <p>Add your first player above.</p>;

  return (
    <ul className={styles.list}>
      {players.map((player) => (
        <li key={player.id} className={styles.item}>{player.name}</li>
      ))}
    </ul>
  );
}

export default function PlayersPage() {
  return (
    <PageShell currentPage="/players" title="Your players">
      <AddPlayerForm />
      <Suspense fallback={<p>Loading players…</p>}>
        <PlayerList />
      </Suspense>
    </PageShell>
  );
}