import { Injectable, Inject } from '@nestjs/common';
import { hash, compare } from 'bcrypt';
import jwt from 'jsonwebtoken';
import type {
  IHashService,
  IJwtService,
  JwtPayload,
  CryptoModuleOptions,
} from './crypto.interface';

@Injectable()
export class HashService implements IHashService {
  private readonly defaultRounds = 12;

  async hash(data: string, rounds = this.defaultRounds): Promise<string> {
    return hash(data, rounds);
  }

  async verify(data: string, hashValue: string): Promise<boolean> {
    return compare(data, hashValue);
  }
}

@Injectable()
export class JwtService implements IJwtService {
  private readonly secret: string;
  private readonly accessExpires: string;
  private readonly refreshExpires: string;

  constructor(
    @Inject('CRYPTO_OPTIONS') private readonly options: CryptoModuleOptions,
  ) {
    this.secret = options.jwtSecret;
    this.accessExpires = options.jwtAccessExpires || '15m';
    this.refreshExpires = options.jwtRefreshExpires || '7d';
  }

  signAccess(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return jwt.sign({ ...payload, type: 'access' }, this.secret, {
      expiresIn: this.accessExpires,
    } as any);
  }

  signRefresh(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return jwt.sign({ ...payload, type: 'refresh' }, this.secret, {
      expiresIn: this.refreshExpires,
    } as any);
  }

  verifyAccess(token: string): JwtPayload {
    return jwt.verify(token, this.secret) as JwtPayload;
  }

  verifyRefresh(token: string): JwtPayload {
    const payload = jwt.verify(token, this.secret) as JwtPayload;
    if (payload.type !== 'refresh') {
      throw new Error('Invalid token type');
    }
    return payload;
  }
}
