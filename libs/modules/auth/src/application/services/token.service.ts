import { Injectable } from '@nestjs/common';
import { Token } from '../../domain/entities';

@Injectable()
export class TokenService {
  async generate(userId: string): Promise<{ accessToken: string; refreshToken: string }> {
    return {
      accessToken: `access_${userId}_${Date.now()}`,
      refreshToken: `refresh_${userId}_${Date.now()}`,
    };
  }

  async findByRefreshToken(refreshToken: string): Promise<Token | null> {
    return null;
  }

  async revokeByUserId(userId: string): Promise<void> {
    return;
  }
}
