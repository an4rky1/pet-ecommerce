import { Profile } from '../entities';

export const IProfileRepository = Symbol('IProfileRepository');

export interface IProfileRepository {
  findByUserId(userId: string): Promise<Profile | null>;
  save(profile: Profile): Promise<Profile>;
}
