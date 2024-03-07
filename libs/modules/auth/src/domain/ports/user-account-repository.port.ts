import type { UserAccount } from '../entities';

export const IUserAccountRepository = Symbol('IUserAccountRepository');

export interface IUserAccountRepository {
  findById(id: string): Promise<UserAccount | null>;
  findByEmail(email: string): Promise<UserAccount | null>;
  save(userAccount: UserAccount): Promise<void>;
  delete(id: string): Promise<void>;
}
