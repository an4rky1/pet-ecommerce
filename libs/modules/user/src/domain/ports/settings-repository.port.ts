import { UserSettings } from '../entities';

export interface ISettingsRepository {
  findByUserId(userId: string): Promise<UserSettings | null>;
  save(settings: UserSettings): Promise<UserSettings>;
}
