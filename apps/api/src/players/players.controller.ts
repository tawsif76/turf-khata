import { type CreatePlayerInput, createPlayerSchema } from '@khata/shared';
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard, UserId } from '../auth/auth.guard.js';
import { PlayersService } from './players.service.js';

@Controller('players')
@UseGuards(AuthGuard)
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @Get()
  findAll(@UserId() userId: number) {
    return this.playersService.findAll(userId);
  }

  @Post()
  create(
    @UserId() userId: number,
    @Body({ schema: createPlayerSchema }) body: CreatePlayerInput,
  ) {
    return this.playersService.create(userId, body);
  }
}