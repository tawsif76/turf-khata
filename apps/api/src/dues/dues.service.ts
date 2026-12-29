import type { DuesSummary } from '@khata/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DuesService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectPinoLogger(DuesService.name) private readonly logger: PinoLogger,
  ) {}

  async findAll(ownerId: number): Promise<DuesSummary> {
    const rows = await this.prisma.player.findMany({
      where: { ownerId, gamePlayers: { some: { paidAt: null } } },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        gamePlayers: {
          where: { paidAt: null },
          orderBy: { game: { playedAt: 'asc' } },
          select: {
            id: true,
            game: { select: { turfName: true, playedAt: true, feePerPlayer: true } },
          },
        },
      },
    });

    const players = rows.map((row) => {
      const dues = row.gamePlayers.map(({ id, game }) => ({
        id,
        turfName: game.turfName,
        playedAt: game.playedAt.toISOString(),
        fee: game.feePerPlayer,
      }));
      const owed = dues.reduce((sum, due) => sum + due.fee, 0);

      return { playerId: row.id, name: row.name, owed, dues };
    });
    const total = players.reduce((sum, player) => sum + player.owed, 0);

    this.logger.info({ playerCount: players.length, total }, 'Found dues');
    return { total, players };
  }

  async markPaid(ownerId: number, id: number) {
    const { count } = await this.prisma.gamePlayer.updateMany({
      where: { id, paidAt: null, player: { ownerId } },
      data: { paidAt: new Date() },
    });
    if (count === 0) {
      throw new NotFoundException('This due was not found or is already paid');
    }

    this.logger.info({ gamePlayerId: id }, 'Due marked as paid');
  }
}