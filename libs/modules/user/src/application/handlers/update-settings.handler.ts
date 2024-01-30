import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { UpdateSettingsCommand } from '../commands/update-settings.command';
import { ISettingsRepository } from '../../domain/ports';
import { UserSettings } from '../../domain/entities';

export interface UpdateSettingsResult {
  id: string;
  userId: string;
  emailNotifications: boolean;
  twoFactorEnabled: boolean;
  language: string;
  timezone: string;
}

@Injectable()
export class UpdateSettingsCommandHandler implements ICommandHandler<UpdateSettingsCommand, UpdateSettingsResult> {
  constructor(
    private readonly settingsRepo: ISettingsRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: UpdateSettingsCommand): Promise<UpdateSettingsResult> {
    let settings = await this.settingsRepo.findByUserId(command.userId);

    if (!settings) {
      settings = {
        id: crypto.randomUUID(),
        userId: command.userId,
        emailNotifications: command.emailNotifications ?? true,
        twoFactorEnabled: command.twoFactorEnabled ?? false,
        language: command.language ?? 'en',
        timezone: command.timezone ?? 'UTC',
      } as UserSettings;
    } else {
      settings.emailNotifications = command.emailNotifications ?? settings.emailNotifications;
      settings.twoFactorEnabled = command.twoFactorEnabled ?? settings.twoFactorEnabled;
      settings.language = command.language ?? settings.language;
      settings.timezone = command.timezone ?? settings.timezone;
    }

    const saved = await this.settingsRepo.save(settings);

    await this.eventPublisher.publish({
      type: 'settings.updated',
      userId: command.userId,
      timestamp: new Date(),
    });

    return {
      id: saved.id,
      userId: saved.userId,
      emailNotifications: saved.emailNotifications,
      twoFactorEnabled: saved.twoFactorEnabled,
      language: saved.language,
      timezone: saved.timezone,
    };
  }
}
