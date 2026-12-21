import { APP_NAME } from '@khata/shared';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return `Hello from ${APP_NAME} API`;
  }
}