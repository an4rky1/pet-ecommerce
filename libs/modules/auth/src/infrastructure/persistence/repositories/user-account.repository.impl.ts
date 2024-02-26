import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserAccountRepository } from '../../../domain/ports/user-account-repository.port';
import { UserAccount } from '../../../domain/aggregates/user-account.aggregate';
import { UserAccountEntity } from '../entities/user-account.entity';
import { UserAccountMapper } from '../mappers/user-account.mapper';

@Injectable()
export class TypeOrmUserAccountRepository implements IUserAccountRepository {
  constructor(
    @InjectRepository(UserAccountEntity)
    private readonly ormRepo: Repository<UserAccountEntity>,
    private readonly mapper: UserAccountMapper,
  ) {}

  async findById(id: string): Promise<UserAccount | null> {
    const entity = await this.ormRepo.findOne({
      where: { id },
      relations: ['sessions', 'oauthAccounts'],
    });

    if (!entity) return null;

    return this.mapper.toDomain(entity);
  }

  async findByEmail(email: string): Promise<UserAccount | null> {
    const entity = await this.ormRepo.findOne({
      where: { email },
      relations: ['sessions', 'oauthAccounts'],
    });

    if (!entity) return null;

    return this.mapper.toDomain(entity);
  }

  async save(userAccount: UserAccount): Promise<void> {
    const entity = this.mapper.toEntity(userAccount);

    const existing = await this.ormRepo.findOne({
      where: { id: entity.id },
      relations: ['sessions'],
    });

    if (existing) {
      Object.assign(existing, entity);
      await this.ormRepo.save(existing);
    } else {
      await this.ormRepo.save(entity);
    }
  }

  async delete(id: string): Promise<void> {
    await this.ormRepo.delete(id);
  }
}
