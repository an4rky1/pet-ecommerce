import { Injectable, Inject } from '@nestjs/common';
import { UserSettings } from '../../domain/entities';
import { UpdateSettingsDto } from '../dtos/user.dtos';
import { ISettingsRepository } from '../../domain/ports';

@Injectable()
export class SettingsService {
  constructor(@Inject(ISettingsRepository) private readonly settingsRepo: ISettingsRepository) {}

  async findByUserId(userId: string): Promise<UserSettings | null> {
    return this.settingsRepo.findByUserId(userId);
  }

  async update(userId: string, dto: UpdateSettingsDto): Promise<UserSettings> {
    let settings = await this.settingsRepo.findByUserId(userId);

    if (!settings) {
      settings = {
        id: crypto.randomUUID(),
        userId,
        emailNotifications: dto.emailNotifications ?? true,
        twoFactorEnabled: dto.twoFactorEnabled ?? false,
        language: dto.language ?? 'en',
        timezone: dto.timezone ?? 'UTC',
      };
    } else {
      settings.emailNotifications =
        dto.emailNotifications ?? settings.emailNotifications;
      settings.twoFactorEnabled =
        dto.twoFactorEnabled ?? settings.twoFactorEnabled;
      settings.language = dto.language ?? settings.language;
      settings.timezone = dto.timezone ?? settings.timezone;
    }

    return this.settingsRepo.save(settings);
  }
}
