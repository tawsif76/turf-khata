import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { createHash, randomBytes } from 'node:crypto';
import { env } from '../env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { REFRESH_TOKEN_MS } from './auth.constants.js';

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  private readonly google = new OAuth2Client({
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
    redirectUri: env.GOOGLE_REDIRECT_URI,
  });

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    @InjectPinoLogger(AuthService.name) private readonly logger: PinoLogger,
  ) {}

  getGoogleUrl(state: string) {
    return this.google.generateAuthUrl({
      scope: ['openid', 'email', 'profile'],
      state,
    });
  }

  async loginWithGoogle(code: string) {
    const { tokens } = await this.google.getToken(code);
    if (!tokens.id_token) throw new UnauthorizedException('Google sent no ID token');

    const ticket = await this.google.verifyIdToken({
      idToken: tokens.id_token,
      audience: env.GOOGLE_CLIENT_ID,
    });
    const profile = ticket.getPayload();
    if (!profile?.email) throw new UnauthorizedException('Google sent no email');

    const email = profile.email;
    const name = profile.name ?? email;

    const user = await this.prisma.user.upsert({
      where: { googleSub: profile.sub },
      update: { email, name },
      create: { googleSub: profile.sub, email, name },
    });

    this.logger.info({ userId: user.id }, 'User signed in');
    return this.createTokens(user.id);
  }

  async refresh(refreshToken: string) {
    const saved = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(refreshToken) },
    });
    if (!saved || saved.expiresAt < new Date()) {
      throw new UnauthorizedException('Please sign in again');
    }

    const { count } = await this.prisma.refreshToken.deleteMany({
      where: { id: saved.id },
    });
    if (count === 0) throw new UnauthorizedException('Please sign in again');

    return this.createTokens(saved.userId);
  }

  async logout(refreshToken: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { tokenHash: hashToken(refreshToken) },
    });
  }

  getUser(userId: number) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    });
  }

  private async createTokens(userId: number) {
    const accessToken = await this.jwt.signAsync({ userId });
    const refreshToken = randomBytes(32).toString('base64url');

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_MS),
        userId,
      },
    });

    return { accessToken, refreshToken };
  }
}