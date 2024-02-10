import { Session } from '../entities';

export const ISessionRepository = Symbol('ISessionRepository');

export interface ISessionRepository {
  create(session: Session): Promise<Session>;
  findByRefreshToken(refreshToken: string): Promise<Session | null>;
  revoke(sessionId: string): Promise<void>;
  revokeByUserId(userId: string): Promise<void>;
}
