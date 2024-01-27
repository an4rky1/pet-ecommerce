import { UserCredentials } from '../entities';

export interface ICredentialsRepository {
  findByEmail(email: string): Promise<UserCredentials | null>;
  create(credentials: UserCredentials): Promise<UserCredentials>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
}
