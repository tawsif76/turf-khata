import type { CreateGameInput } from '@khata/shared';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class GamesService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectPinoLogger(GamesService.name) private readonly logger: PinoLogger,
  ) {}

  async create(ownerId: number, input: CreateGameInput) {
    const { turfName, playedAt, feePerPlayer, playerIds } = input;

    const ownedCount = await this.prisma.player.count({
      where: { id: { in: playerIds }, ownerId },
    });
    if (ownedCount !== playerIds.length) {
      throw new BadRequestException('Pick each player once, from your own list');
    }

    const game = await this.prisma.game.create({
      data: {
        turfName,
        playedAt: new Date(playedAt),
        feePerPlayer,
        ownerId,
        gamePlayers: {
          create: playerIds.map((playerId) => ({ playerId })),
        },
      },
      select: { id: true },
    });

    this.logger.info({ gameId: game.id, playerCount: playerIds.length }, 'Game logged');
    return game;
  }
}