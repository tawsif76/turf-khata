import {
    Controller,
    Get,
    HttpCode,
    Post,
    Query,
    Req,
    Res,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import type { CookieOptions, Request, Response } from 'express';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { randomBytes } from 'node:crypto';
import { env } from '../env.js';
import { ACCESS_TOKEN_MS, REFRESH_TOKEN_MS } from './auth.constants.js';
import { AuthGuard, UserId } from './auth.guard.js';
import { AuthService } from './auth.service.js';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
};
const accessCookie: CookieOptions = { ...cookieOptions, path: '/' };
const refreshCookie: CookieOptions = { ...cookieOptions, path: '/auth' };
const stateCookie: CookieOptions = { ...cookieOptions, path: '/auth/google' };

function setTokenCookies(
  res: Response,
  tokens: { accessToken: string; refreshToken: string },
) {
  res.cookie('access_token', tokens.accessToken, {
    ...accessCookie,
    maxAge: ACCESS_TOKEN_MS,
  });
  res.cookie('refresh_token', tokens.refreshToken, {
    ...refreshCookie,
    maxAge: REFRESH_TOKEN_MS,
  });
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @InjectPinoLogger(AuthController.name) private readonly logger: PinoLogger,
  ) {}

  @Get('google')
  startGoogle(@Res() res: Response) {
    const state = randomBytes(32).toString('base64url');
    res.cookie('oauth_state', state, { ...stateCookie, maxAge: 10 * 60 * 1000 });
    res.redirect(this.authService.getGoogleUrl(state));
  }

  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    res.clearCookie('oauth_state', stateCookie);

    if (!code || !state || state !== req.cookies.oauth_state) {
      res.redirect(`${env.WEB_URL}/login?error=google`);
      return;
    }

    try {
      const tokens = await this.authService.loginWithGoogle(code);
      setTokenCookies(res, tokens);
      res.redirect(`${env.WEB_URL}/players`);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown';
      this.logger.warn({ reason }, 'Google sign-in failed');
      res.redirect(`${env.WEB_URL}/login?error=google`);
    }
  }

  @Post('refresh')
  @HttpCode(204)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies.refresh_token;
    if (!refreshToken) throw new UnauthorizedException('Please sign in again');

    const tokens = await this.authService.refresh(refreshToken);
    setTokenCookies(res, tokens);
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies.refresh_token;
    if (refreshToken) await this.authService.logout(refreshToken);

    res.clearCookie('access_token', accessCookie);
    res.clearCookie('refresh_token', refreshCookie);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@UserId() userId: number) {
    return this.authService.getUser(userId);
  }
}