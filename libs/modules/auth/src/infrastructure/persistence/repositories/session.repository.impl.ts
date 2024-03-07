import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SessionEntity } from '../entities';
import { Session } from '../../domain/entities';
import { ISessionRepository } from '../../domain/ports';

@Injectable()
export class SessionRepository implements ISessionRepository {
  constructor(
    @InjectRepository(SessionEntity)
    private readonly sessionEntityRepo: Repository<SessionEntity>,
  ) {}

  async create(session: Session): Promise<Session> {
    const entity = this.toEntity(session);
    const saved = await this.sessionEntityRepo.save(entity);
    return this.toDomain(saved);
  }

  async findByRefreshToken(refreshToken: string): Promise<Session | null> {
    const entity = await this.sessionEntityRepo.findOne({
      where: { refreshToken, revokedAt: null },
    });
    return entity ? this.toDomain(entity) : null;
  }

  async revoke(sessionId: string, reason?: string): Promise<void> {
    await this.sessionEntityRepo.update(sessionId, {
      revokedAt: new Date(),
      revokedReason: reason || null,
    });
  }

  async revokeByUserId(userId: string, reason?: string): Promise<void> {
    await this.sessionEntityRepo.update(
      { userId, revokedAt: null },
      {
        revokedAt: new Date(),
        revokedReason: reason || null,
      },
    );
  }

  async saveForUser(
    userId: string,
    refreshToken: string,
    userAgent: Record<string, unknown>,
    ip: Record<string, unknown>,
    expiresAt: Date,
  ): Promise<Session> {
    const entity = new SessionEntity();
    entity.id = crypto.randomUUID();
    entity.userId = userId;
    entity.refreshToken = refreshToken;
    entity.userAgent = JSON.stringify(userAgent);
    entity.ip = JSON.stringify(ip);
    entity.expiresAt = expiresAt;
    entity.createdAt = new Date();

    const saved = await this.sessionEntityRepo.save(entity);
    return this.toDomain(saved);
  }

  private toEntity(domain: Session): SessionEntity {
    const entity = new SessionEntity();
    entity.id = domain.id;
    entity.userId = domain.userId;
    entity.refreshToken = domain.refreshToken;
    entity.userAgent = domain.userAgent;
    entity.ip = domain.ip;
    entity.expiresAt = domain.expiresAt;
    entity.createdAt = domain.createdAt;
    return entity;
  }

  private toDomain(entity: SessionEntity): Session {
    return {
      id: entity.id,
      userId: entity.userId,
      refreshToken: entity.refreshToken,
      userAgent: entity.userAgent ?? undefined,
      ip: entity.ip ?? undefined,
      expiresAt: entity.expiresAt,
      revokedAt: entity.revokedAt ?? undefined,
      revokedReason: entity.revokedReason ?? undefined,
      createdAt: entity.createdAt,
    };
  }
}
