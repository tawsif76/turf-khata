import { API_URL } from '@/lib/api';
import type { Player } from '@khata/shared';
import { Suspense } from 'react';
import { AddPlayerForm } from './add-player-form';
import styles from './players.module.css';

async function PlayerList() {
  const res = await fetch(`${API_URL}/players`);
  if (!res.ok) throw new Error('Could not load players');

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
      <h1 className={styles.title}>Your players</h1>
      <AddPlayerForm />
      <Suspense fallback={<p>Loading players…</p>}>
        <PlayerList />
      </Suspense>
    </main>
  );
}