import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Token } from '../../domain/entities';
import { ITokenRepository } from '../../domain/ports';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  refreshExpiresIn: string;
}

@Injectable()
export class TokenService implements ITokenRepository {
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  async generate(userId: string, email: string): Promise<TokenPair> {
    const payload = { sub: userId, email };

    return {
      accessToken: this.jwtService.sign(payload, { expiresIn: '15m' }),
      refreshToken: this.jwtService.sign(payload, { expiresIn: '7d' }),
      expiresIn: '15m',
      refreshExpiresIn: '7d',
    };
  }

  async verify(token: string): Promise<{ sub: string; email: string }> {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new Error('Invalid or expired token');
    }
  }

  async generateTokenEntity(userId: string): Promise<Token> {
    const { accessToken, refreshToken } = await this.generate(userId, '');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    return {
      id: crypto.randomUUID(),
      userId,
      accessToken,
      refreshToken,
      expiresAt,
      createdAt: new Date(),
    };
  }

  async findByRefreshToken(refreshToken: string): Promise<Token | null> {
    return null;
  }

  async revokeByUserId(userId: string): Promise<void> {
    return;
  }
}
