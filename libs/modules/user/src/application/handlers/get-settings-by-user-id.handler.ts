import { Injectable, Inject } from '@nestjs/common';
import { IQueryHandler } from '@org/core';
import { GetSettingsByUserIdQuery } from '../queries/get-settings-by-user-id.query';
import { ISettingsRepository } from '../../domain/ports';
import { UserSettings } from '../../domain/entities';

@Injectable()
export class GetSettingsByUserIdQueryHandler
  implements IQueryHandler<GetSettingsByUserIdQuery, UserSettings | null>
{
  constructor(@Inject(ISettingsRepository) private readonly settingsRepo: ISettingsRepository) {}

  async execute(query: GetSettingsByUserIdQuery): Promise<UserSettings | null> {
    return this.settingsRepo.findByUserId(query.userId);
  }
}
