export interface IHashService {
  hash(data: string, rounds?: number): Promise<string>;
  verify(data: string, hash: string): Promise<boolean>;
}

export interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
  type?: 'access' | 'refresh';
}

export interface IJwtService {
  signAccess(payload: Omit<JwtPayload, 'iat' | 'exp'>): string;
  signRefresh(payload: Omit<JwtPayload, 'iat' | 'exp'>): string;
  verifyAccess(token: string): JwtPayload;
  verifyRefresh(token: string): JwtPayload;
}

export interface CryptoModuleOptions {
  jwtSecret: string;
  jwtAccessExpires?: string;
  jwtRefreshExpires?: string;
  bcryptRounds?: number;
}
