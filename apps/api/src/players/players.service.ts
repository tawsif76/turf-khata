import type { CreatePlayerInput } from "@khata/shared";
import { ConflictException, Injectable } from "@nestjs/common";
import { InjectPinoLogger, PinoLogger } from "nestjs-pino";
import { Prisma } from "../generated/prisma/client.js";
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

    async create(ownerId: number, input: CreatePlayerInput) {
        try {
            const player = await this.prisma.player.create({
                data: {name: input.name, ownerId},
                select: {id: true, name: true},
            })
            this.logger.info({playerID: player.id}, 'Player Created');
            return player;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new  ConflictException(`you already have a player named ${input.name}`);
            }
            throw error;
        }
    }
}