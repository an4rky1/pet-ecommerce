import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { UpdateSettingsCommand } from '../commands/update-settings.command';
import { ISettingsRepository } from '../../domain/ports';
import { USER_EVENT_TYPES, SettingsUpdatedEvent } from '@org/contracts';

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
    @Inject(ISettingsRepository) private readonly settingsRepo: ISettingsRepository,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher,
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
      };
    } else {
      settings.emailNotifications = command.emailNotifications ?? settings.emailNotifications;
      settings.twoFactorEnabled = command.twoFactorEnabled ?? settings.twoFactorEnabled;
      settings.language = command.language ?? settings.language;
      settings.timezone = command.timezone ?? settings.timezone;
    }

    const saved = await this.settingsRepo.save(settings);

    const event: SettingsUpdatedEvent = {
      type: USER_EVENT_TYPES.SETTINGS_UPDATED,
      aggregateId: command.userId,
      userId: command.userId,
      changes: {
        emailNotifications: saved.emailNotifications,
        twoFactorEnabled: saved.twoFactorEnabled,
        language: saved.language,
        timezone: saved.timezone,
      },
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);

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
