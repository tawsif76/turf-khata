import { type CreatePlayerInput, createPlayerSchema } from "@khata/shared";
import { Body, Controller, Get, Post } from "@nestjs/common";
import { PlayersService } from "./players.service.js";

const TEMP_OWNER_ID = 1;

@Controller('players')
export class PlayersController {
    constructor(private readonly playersService: PlayersService) {}

    @Get()
    findAll() {
        return this.playersService.findAll(TEMP_OWNER_ID);
    }

    @Post()
    create(@Body({ schema: createPlayerSchema }) body: CreatePlayerInput) {
    return this.playersService.create(TEMP_OWNER_ID, body);
    }
} 