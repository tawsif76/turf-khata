import { PageShell } from '@/components/page-shell';
import { serverFetch } from '@/lib/server-fetch';
import type { Player } from '@khata/shared';
import Link from 'next/link';
import { Suspense } from 'react';
import { GameForm } from './game-form';

async function GameFormWithPlayers() {
  const res = await serverFetch('/players', '/games/new');
  const players: Player[] = await res.json();

  if (players.length === 0) {
    return (
      <p>
        You have no players yet. <Link href="/players">Add players</Link> first.
      </p>
    );
  }

  return <GameForm players={players} />;
}

export default function NewGamePage() {
  return (
    <PageShell currentPage="/games/new" title="Log a game">
      <Suspense fallback={<p>Loading players…</p>}>
        <GameFormWithPlayers />
      </Suspense>
    </PageShell>
  );
}