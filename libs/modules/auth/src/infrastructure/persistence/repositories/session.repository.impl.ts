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
      where: { refreshToken },
    });
    return entity ? this.toDomain(entity) : null;
  }

  async revoke(sessionId: string): Promise<void> {
    await this.sessionEntityRepo.delete(sessionId);
  }

  async revokeByUserId(userId: string): Promise<void> {
    await this.sessionEntityRepo.delete({ userId });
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
      createdAt: entity.createdAt,
    };
  }
}
