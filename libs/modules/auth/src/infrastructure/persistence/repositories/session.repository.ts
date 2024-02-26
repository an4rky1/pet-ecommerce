import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SessionEntity } from '../entities/session.entity';

@Injectable()
export class SessionRepository {
  constructor(
    @InjectRepository(SessionEntity)
    private readonly ormRepo: Repository<SessionEntity>,
  ) {}

  async saveForUser(userId: string, refreshTokenHash: string, deviceInfo: Record<string, unknown>, ipInfo: Record<string, unknown>, expiresAt: Date): Promise<SessionEntity> {
    const entity = this.ormRepo.create({
      userId,
      refreshTokenHash,
      deviceInfo,
      ipInfo,
      expiresAt,
      isRevoked: false,
    });
    return this.ormRepo.save(entity);
  }

  async revoke(sessionId: string): Promise<void> {
    await this.ormRepo.update(sessionId, { isRevoked: true });
  }

  async revokeAllForUser(userId: string, reason?: string): Promise<void> {
    await this.ormRepo.update({ userId, isRevoked: false }, { isRevoked: true, revokedReason: reason });
  }
}
