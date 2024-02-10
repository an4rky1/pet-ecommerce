import { UserCredentials } from '../entities';

export const ICredentialsRepository = Symbol('ICredentialsRepository');

export interface ICredentialsRepository {
  findByEmail(email: string): Promise<UserCredentials | null>;
  create(credentials: UserCredentials): Promise<UserCredentials>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
}
