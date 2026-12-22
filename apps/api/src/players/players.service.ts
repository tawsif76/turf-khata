import { Injectable } from "@nestjs/common";
import { InjectPinoLogger, PinoLogger } from "nestjs-pino";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class PlayersService {
    constructor(private readonly prisma: PrismaService, 
        @InjectPinoLogger(PlayersService.name) private readonly logger: PinoLogger,) {}
    
    
    async findAll(ownerId: number) {
        const players = await this.prisma.player.findMany({
            select: { id: true, name: true },
            where: { ownerId },
            orderBy: { name: 'asc' },
        });
        this.logger.info({ count: players.length }, 'Found players');
        return players;
    }
}