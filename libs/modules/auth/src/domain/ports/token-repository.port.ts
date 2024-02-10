import { Token } from '../entities';

export const ITokenRepository = Symbol('ITokenRepository');

export interface ITokenRepository {
  generate(token: Token): Promise<Token>;
  findByRefreshToken(refreshToken: string): Promise<Token | null>;
  revokeByUserId(userId: string): Promise<void>;
}
