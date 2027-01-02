import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { DuesModule } from './dues/dues.module.js';
import { GamesModule } from './games/games.module.js';
import { PlayersModule } from './players/players.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        transport: { target: 'pino-pretty', options: {singleLine: true}},
        serializers: {
          req: (req) => ({ id: req.id, method: req.method, url: req.url.split('?')[0] }),
          res: (res) => ({ statusCode: res.statusCode }),
        },
        redact: ['req.headers.cookie', 'req.headers.authorization'],
      },
    }),
    AuthModule,
    PrismaModule,
    GamesModule,
    DuesModule,
    PlayersModule,  
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}