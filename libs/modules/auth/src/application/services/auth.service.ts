import { Injectable, Optional } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ICredentialsRepository } from '../../domain/ports';
import { UserCredentials } from '../../domain/entities';
import { LoginDto, RegisterDto, RefreshTokenDto } from '../dtos/auth.dtos';
import { AUTH_EVENTS, AuthLoginEvent, AuthRegisterEvent } from '@org/shared';
import { JwtTokenService } from './jwt-token.service';

@Injectable()
export class AuthService {
  private eventEmitter?: (topic: string, data: Record<string, unknown>) => Promise<void>;
  private readonly bcryptRounds = 12;

  constructor(
    private readonly credentialsRepo: ICredentialsRepository,
    private readonly jwtTokenService: JwtTokenService,
    @Optional() eventEmitter?: (topic: string, data: Record<string, unknown>) => Promise<void>,
  ) {
    this.eventEmitter = eventEmitter;
  }

  async login(dto: LoginDto & { ip?: string }): Promise<{ accessToken: string; refreshToken: string; user: UserCredentials }> {
    const existing = await this.credentialsRepo.findByEmail(dto.email);
    if (!existing) {
      throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, existing.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    await this.emitEvent<AuthLoginEvent>(AUTH_EVENTS.LOGIN, {
      userId: existing.id,
      email: existing.email,
      timestamp: new Date().toISOString(),
      ip: dto.ip ?? 'unknown',
    });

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

    await this.emitEvent<AuthRegisterEvent>(AUTH_EVENTS.REGISTER, {
      userId: user.id,
      email: user.email,
      name: dto.name,
      timestamp: new Date().toISOString(),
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

  private async emitEvent<T>(topic: string, data: T): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter(topic, data as Record<string, unknown>);
    }
  }
}
