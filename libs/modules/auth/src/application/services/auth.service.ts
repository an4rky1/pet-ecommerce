import { Injectable, Optional } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CredentialsRepository } from '../../infrastructure/repositories/credentials.repository';
import { UserCredentials } from '../../domain/entities';
import { LoginDto, RegisterDto, RefreshTokenDto } from '../dtos/auth.dtos';
import { AUTH_EVENTS, AuthLoginEvent, AuthRegisterEvent } from '@org/shared';

@Injectable()
export class AuthService {
  private eventEmitter?: (topic: string, data: Record<string, unknown>) => Promise<void>;
  private readonly bcryptRounds = 12;

  constructor(
    private readonly credentialsRepo: CredentialsRepository,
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
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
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
      email: dto.email,
      passwordHash,
    });

    await this.emitEvent<AuthRegisterEvent>(AUTH_EVENTS.REGISTER, {
      userId: user.id,
      email: user.email,
      name: dto.name,
      timestamp: new Date().toISOString(),
    });

    return {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      user,
    };
  }

  async refreshToken(dto: RefreshTokenDto): Promise<{ accessToken: string; refreshToken: string }> {
    return {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
    };
  }

  async validateToken(token: string): Promise<{ isValid: boolean; userId: string }> {
    return { isValid: token.length > 0, userId: '1' };
  }

  private async emitEvent<T>(topic: string, data: T): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter(topic, data as Record<string, unknown>);
    }
  }
}
