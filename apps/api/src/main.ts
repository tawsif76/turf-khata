import { StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { env } from './env.js';

const app = await NestFactory.create(AppModule, { bufferLogs: true });
app.useLogger(app.get(Logger));
app.enableShutdownHooks();
app.use(cookieParser());
app.useGlobalPipes(new StandardSchemaValidationPipe());
app.enableCors({ origin: env.WEB_URL, credentials: true });
await app.listen(env.PORT);