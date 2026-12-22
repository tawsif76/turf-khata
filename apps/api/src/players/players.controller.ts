import { Controller, Get } from "@nestjs/common";
import { PlayersService } from "./players.service.js";

const TEMP_OWNER_ID = 1;

@Controller('players')
export class PlayersController {
    constructor(private readonly playersService: PlayersService) {}

    @Get()
    findAll() {
        return this.playersService.findAll(TEMP_OWNER_ID);
    }
} 