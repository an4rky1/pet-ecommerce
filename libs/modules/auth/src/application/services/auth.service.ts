import { Injectable, Optional } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ICredentialsRepository } from '../../domain/ports';
import { UserCredentials } from '../../domain/entities';
import { LoginDto, RegisterDto, RefreshTokenDto } from '../dtos/auth.dtos';
import { JwtTokenService } from './jwt-token.service';

export type AuthEventEmitter = (topic: string, data: Record<string, unknown>) => Promise<void>;

@Injectable()
export class AuthService {
  private readonly bcryptRounds = 12;

  constructor(
    private readonly credentialsRepo: ICredentialsRepository,
    private readonly jwtTokenService: JwtTokenService,
    @Optional() private readonly eventEmitter?: AuthEventEmitter,
  ) {}

  async login(dto: LoginDto & { ip?: string }): Promise<{ accessToken: string; refreshToken: string; user: UserCredentials }> {
    const existing = await this.credentialsRepo.findByEmail(dto.email);
    if (!existing) {
      throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, existing.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    return {
      accessToken: this.jwtTokenService.generateAccessToken(existing),
      refreshToken: this.jwtTokenService.generateRefreshToken(existing),
      user: existing,
    };
  }

  async register(dto: RegisterDto): Promise<{ accessToken: string; refreshToken: string; user: UserCredentials }> {
    const existing = await this.credentialsRepo.findByEmail(dto.email);
    if (existing) {
      throw new Error('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.bcryptRounds);

    const user = await this.credentialsRepo.create({
      id: crypto.randomUUID(),
      email: dto.email,
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return {
      accessToken: this.jwtTokenService.generateAccessToken(user),
      refreshToken: this.jwtTokenService.generateRefreshToken(user),
      user,
    };
  }

  async refreshToken(dto: RefreshTokenDto): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = this.jwtTokenService.verifyRefreshToken(dto.refreshToken);
    const user = { id: payload.sub, email: payload.email } as UserCredentials;
    return {
      accessToken: this.jwtTokenService.generateAccessToken(user),
      refreshToken: this.jwtTokenService.generateRefreshToken(user),
    };
  }

  async validateToken(token: string): Promise<{ isValid: boolean; userId: string }> {
    try {
      const payload = this.jwtTokenService.verifyAccessToken(token);
      return { isValid: true, userId: payload.sub };
    } catch {
      return { isValid: false, userId: '' };
    }
  }
}
