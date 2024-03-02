import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TokenEntity } from '../entities';
import { Token } from '../../domain/entities';
import { ITokenRepository } from '../../domain/ports';

@Injectable()
export class TokenRepository implements ITokenRepository {
  constructor(
    @InjectRepository(TokenEntity)
    private readonly tokenEntityRepo: Repository<TokenEntity>,
  ) {}

  async generate(token: Token): Promise<Token> {
    const entity = this.toEntity(token);
    const saved = await this.tokenEntityRepo.save(entity);
    return this.toDomain(saved);
  }

  async findByRefreshToken(refreshToken: string): Promise<Token | null> {
    const entity = await this.tokenEntityRepo.findOne({
      where: { refreshToken },
    });
    return entity ? this.toDomain(entity) : null;
  }

  async revokeByUserId(userId: string): Promise<void> {
    await this.tokenEntityRepo.delete({ userId });
  }

  private toEntity(domain: Token): TokenEntity {
    const entity = new TokenEntity();
    entity.id = domain.id;
    entity.userId = domain.userId;
    entity.accessToken = domain.accessToken;
    entity.refreshToken = domain.refreshToken;
    entity.expiresAt = domain.expiresAt;
    entity.createdAt = domain.createdAt;
    return entity;
  }

  private toDomain(entity: TokenEntity): Token {
    return {
      id: entity.id,
      userId: entity.userId,
      accessToken: entity.accessToken,
      refreshToken: entity.refreshToken,
      expiresAt: entity.expiresAt,
      createdAt: entity.createdAt,
    };
  }
}
