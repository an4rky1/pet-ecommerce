import { Token } from '../entities';

export interface ITokenRepository {
  generate(token: Token): Promise<Token>;
  findByRefreshToken(refreshToken: string): Promise<Token | null>;
  revokeByUserId(userId: string): Promise<void>;
}
