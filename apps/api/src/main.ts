import { StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import 'dotenv/config';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule, {bufferLogs: true});
app.useLogger(app.get(Logger));
app.enableShutdownHooks();
app.useGlobalPipes(new StandardSchemaValidationPipe());
app.enableCors({ origin: 'http://localhost:3000' });
await app.listen(process.env.PORT ?? 3001);