import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  refreshExpiresIn: string;
}

@Injectable()
export class TokenService {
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
}
