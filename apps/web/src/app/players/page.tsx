import { UserBar } from '@/components/user-bar';
import { serverFetch } from '@/lib/server-fetch';
import type { Player } from '@khata/shared';
import { Suspense } from 'react';
import { AddPlayerForm } from './add-player-form';
import styles from './players.module.css';

async function PlayerList() {
  const res = await serverFetch('/players');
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
    <main className={styles.page}>
      <Suspense fallback={<p>Loadingp…</p>}>
        <UserBar />
      </Suspense>
      <h1 className={styles.title}>Your players</h1>
      <AddPlayerForm />
      <Suspense fallback={<p>Loading players…</p>}>
        <PlayerList />
      </Suspense>
    </main>
  );
}