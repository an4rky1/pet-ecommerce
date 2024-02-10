import { UserSettings } from '../entities';

export const ISettingsRepository = Symbol('ISettingsRepository');

export interface ISettingsRepository {
  findByUserId(userId: string): Promise<UserSettings | null>;
  save(settings: UserSettings): Promise<UserSettings>;
}
