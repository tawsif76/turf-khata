'use client';

import { clientFetch } from '@/lib/client-fetch';
import { createGameSchema, type Player } from '@khata/shared';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import styles from './game-form.module.css';

export function GameForm({ players }: { players: Player[] }) {
  const router = useRouter();
  const [turfName, setTurfName] = useState('');
  const [playedAt, setPlayedAt] = useState('');
  const [fee, setFee] = useState('');
  const [playerIds, setPlayerIds] = useState<number[]>([]);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  function togglePlayer(id: number) {
    setPlayerIds((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaved(false);

    const result = createGameSchema.safeParse({
      turfName,
      playedAt,
      feePerPlayer: Number(fee),
      playerIds,
    });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setSaving(true);
    try {
      const res = await clientFetch('/games', {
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

      setTurfName('');
      setPlayedAt('');
      setFee('');
      setPlayerIds([]);
      setSaved(true);
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label className={styles.field}>
        Turf name
        <input
          value={turfName}
          onChange={(event) => setTurfName(event.target.value)}
          placeholder="Kings Arena"
          className={styles.input}
        />
      </label>

      <label className={styles.field}>
        Date
        <input
          type="date"
          value={playedAt}
          onChange={(event) => setPlayedAt(event.target.value)}
          className={styles.input}
        />
      </label>

      <label className={styles.field}>
        Fee per player (taka)
        <input
          inputMode="numeric"
          value={fee}
          onChange={(event) => setFee(event.target.value)}
          placeholder="200"
          className={styles.input}
        />
      </label>

      <fieldset className={styles.players}>
        <legend>Who played? ({playerIds.length} picked)</legend>
        {players.map((player) => (
          <label key={player.id} className={styles.player}>
            <input
              type="checkbox"
              checked={playerIds.includes(player.id)}
              onChange={() => togglePlayer(player.id)}
            />
            {player.name}
          </label>
        ))}
      </fieldset>

      <button disabled={saving} className={styles.button}>
        {saving ? 'Saving…' : 'Save game'}
      </button>

      {error && <p role="alert" className={styles.error}>{error}</p>}
      {saved && <p role="status" className={styles.saved}>Game saved.</p>}
    </form>
  );
}