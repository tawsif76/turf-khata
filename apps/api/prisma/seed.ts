import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client.js';

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    options: '-c TimeZone=UTC',
});

const prisma = new PrismaClient({adapter});

await prisma.gamePlayer.deleteMany();
await prisma.game.deleteMany();
await prisma.player.deleteMany();

const owner = await prisma.user.upsert({
    where: {googleSub: 'test-1'},
    update: {},
    create: { googleSub: 'test-1', email: 'test@example.com', name: 'Test Organiser' },
});

const names = ['Rafi', 'Sakib', 'Tanvir', 'Nabil', 'Imran', 'Fahim'];
const players = [];


for (const name of names) {
  const player = await prisma.player.create({
    data: { name, ownerId: owner.id },
  });
  players.push(player);
}

const games = [
  { turfName: 'Kings Arena', playedAt: new Date('2026-12-18'), feePerPlayer: 250 },
  { turfName: 'Banani Turf', playedAt: new Date('2026-12-11'), feePerPlayer: 200 },
  { turfName: 'Kings Arena', playedAt: new Date('2026-12-04'), feePerPlayer: 250 },
];

for (const gameData of games) {
  const game = await prisma.game.create({
    data: { ...gameData, ownerId: owner.id },
  });

  for (const player of players) {
    const hasPaid = Math.random() < 0.5;

    await prisma.gamePlayer.create({
      data: {
        gameId: game.id,
        playerId: player.id,
        paidAt: hasPaid ? new Date() : null,
      },
    });
  }
}

console.log(`Seeded ${players.length} players and ${games.length} games`);
await prisma.$disconnect();