import { Injectable } from '@nestjs/common';
import { UserSettings } from '../../domain/entities';
import { UpdateSettingsDto } from '../dtos/user.dtos';

@Injectable()
export class SettingsService {
  async findByUserId(_userId: string): Promise<UserSettings | null> {
    return null;
  }

  async update(userId: string, dto: UpdateSettingsDto): Promise<UserSettings> {
    return {
      id: '1',
      userId,
      emailNotifications: dto.emailNotifications ?? true,
      twoFactorEnabled: dto.twoFactorEnabled ?? false,
      language: dto.language ?? 'en',
      timezone: dto.timezone ?? 'UTC',
    };
  }
}
