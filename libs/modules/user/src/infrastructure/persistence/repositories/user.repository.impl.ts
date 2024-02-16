import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserRepository } from '../../../domain/ports';
import { User } from '../../../domain/aggregates';
import { UserEntity } from '../entities/user.entity';
import { ProfileEntity } from '../entities/profile.entity';
import { UserSettingsEntity } from '../entities/settings.entity';
import { UserMapper } from '../mappers/user.mapper';

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    private readonly mapper: UserMapper,
  ) {}

  async findById(id: string): Promise<User | null> {
    const userEntity = await this.userRepo.findOne({
      where: { id },
      relations: ['profile', 'settings'],
    });

    if (!userEntity) return null;

    return this.mapper.toDomain(
      userEntity,
      userEntity.profile as ProfileEntity,
      userEntity.settings as UserSettingsEntity,
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    const userEntity = await this.userRepo.findOne({
      where: { email },
      relations: ['profile', 'settings'],
    });

    if (!userEntity) return null;

    return this.mapper.toDomain(
      userEntity,
      userEntity.profile as ProfileEntity,
      userEntity.settings as UserSettingsEntity,
    );
  }

  async save(user: User): Promise<void> {
    const entity = this.mapper.toEntity(user);
    await this.userRepo.save(entity);
  }

  async delete(id: string): Promise<void> {
    await this.userRepo.delete(id);
  }
}
