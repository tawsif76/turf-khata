import { type CreateGameInput, createGameSchema } from '@khata/shared';
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard, UserId } from '../auth/auth.guard.js';
import { GamesService } from './games.service.js';

@Controller('games')
@UseGuards(AuthGuard)
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post()
  create(
    @UserId() userId: number,
    @Body({ schema: createGameSchema }) body: CreateGameInput,
  ) {
    return this.gamesService.create(userId, body);
  }
}