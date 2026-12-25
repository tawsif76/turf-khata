import {
    type CanActivate,
    createParamDecorator,
    type ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

type AuthRequest = Request & { userId: number };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthRequest>();

    try {
      const payload = await this.jwt.verifyAsync<{ userId: number }>(
        req.cookies.access_token,
      );
      req.userId = payload.userId;
      return true;
    } catch {
      throw new UnauthorizedException('Please sign in');
    }
  }
}

export const UserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthRequest>().userId,
);