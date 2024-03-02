import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserCredentialsEntity } from '../entities';
import { UserCredentials } from '../../domain/entities';
import { ICredentialsRepository } from '../../domain/ports';

@Injectable()
export class CredentialsRepository implements ICredentialsRepository {
  constructor(
    @InjectRepository(UserCredentialsEntity)
    private readonly repo: Repository<UserCredentialsEntity>,
  ) {}

  async findByEmail(email: string): Promise<UserCredentials | null> {
    const entity = await this.repo.findOne({ where: { email } });
    if (!entity) return null;
    return this.toDomain(entity);
  }

  async create(data: { email: string; passwordHash: string }): Promise<UserCredentials> {
    const entity = this.repo.create({
      email: data.email,
      passwordHash: data.passwordHash,
    });
    const saved = await this.repo.save(entity);
    return this.toDomain(saved);
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.repo.update(userId, { passwordHash });
  }

  private toDomain(entity: UserCredentialsEntity): UserCredentials {
    return {
      id: entity.id,
      email: entity.email,
      passwordHash: entity.passwordHash,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
