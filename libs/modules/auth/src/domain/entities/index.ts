export * from './session.entity';

export interface UserCredentials {
  userId: string;
  passwordHash: string;
}
