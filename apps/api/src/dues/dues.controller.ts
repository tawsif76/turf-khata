import { Controller, Get, HttpCode, Param, ParseIntPipe, Patch, UseGuards } from '@nestjs/common';
import { AuthGuard, UserId } from '../auth/auth.guard.js';
import { DuesService } from './dues.service.js';

@Controller('dues')
@UseGuards(AuthGuard)
export class DuesController {
  constructor(private readonly duesService: DuesService) {}

  @Get()
  findAll(@UserId() userId: number) {
    return this.duesService.findAll(userId);
  }

  @Patch(':id/paid')
  @HttpCode(204)
  markPaid(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.duesService.markPaid(userId, id);
  }
}