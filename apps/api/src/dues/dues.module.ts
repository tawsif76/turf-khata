import { Module } from '@nestjs/common';
import { DuesController } from './dues.controller.js';
import { DuesService } from './dues.service.js';

@Module({
  controllers: [DuesController],
  providers: [DuesService],
})
export class DuesModule {}