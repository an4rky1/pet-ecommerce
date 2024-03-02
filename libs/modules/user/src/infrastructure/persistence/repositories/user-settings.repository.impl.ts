import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSettingsEntity } from '../entities';
import { UserSettings } from '../../domain/entities';
import { ISettingsRepository } from '../../domain/ports';

@Injectable()
export class SettingsRepository implements ISettingsRepository {
  constructor(
    @InjectRepository(UserSettingsEntity)
    private readonly settingsEntityRepo: Repository<UserSettingsEntity>,
  ) {}

  async findByUserId(userId: string): Promise<UserSettings | null> {
    const entity = await this.settingsEntityRepo.findOne({ where: { userId } });
    return entity ? this.toDomain(entity) : null;
  }

  async save(settings: UserSettings): Promise<UserSettings> {
    const entity = this.toEntity(settings);
    const saved = await this.settingsEntityRepo.save(entity);
    return this.toDomain(saved);
  }

  private toEntity(domain: UserSettings): UserSettingsEntity {
    const entity = new UserSettingsEntity();
    entity.id = domain.id;
    entity.userId = domain.userId;
    entity.emailNotifications = domain.emailNotifications;
    entity.twoFactorEnabled = domain.twoFactorEnabled;
    entity.language = domain.language;
    entity.timezone = domain.timezone;
    return entity;
  }

  private toDomain(entity: UserSettingsEntity): UserSettings {
    return {
      id: entity.id,
      userId: entity.userId,
      emailNotifications: entity.emailNotifications,
      twoFactorEnabled: entity.twoFactorEnabled,
      language: entity.language,
      timezone: entity.timezone,
    };
  }
}
