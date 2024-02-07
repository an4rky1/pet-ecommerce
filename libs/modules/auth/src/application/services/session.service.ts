import { Injectable } from '@nestjs/common';
import { Session } from '../../domain/entities';

@Injectable()
export class SessionService {
  async create(userId: string, userAgent: string, ip: string): Promise<Session> {
    return {
      id: crypto.randomUUID(),
      userId,
      refreshToken: crypto.randomUUID(),
      userAgent,
      ip,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    };
  }

  async revoke(_sessionId: string): Promise<boolean> {
    return true;
  }

  async findByRefreshToken(_refreshToken: string): Promise<Session | null> {
    return null;
  }
}
