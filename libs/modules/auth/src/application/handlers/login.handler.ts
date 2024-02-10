import { Injectable, Inject } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { IEventPublisher, ICommandHandler } from '@org/core';
import { LoginCommand } from '../commands/login.command';
import { JwtTokenService } from '../services/jwt-token.service';
import { ICredentialsRepository } from '../../domain/ports';
import {
  AUTH_EVENT_TYPES,
  UserLoggedInEvent,
  LoginFailedEvent,
} from '@org/contracts';

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
}

@Injectable()
export class LoginCommandHandler
  implements ICommandHandler<LoginCommand, LoginResult>
{
  constructor(
    @Inject(ICredentialsRepository) private readonly credentialsRepo: ICredentialsRepository,
    private readonly jwtTokenService: JwtTokenService,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher
  ) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const existing = await this.credentialsRepo.findByEmail(command.email);
    if (!existing) {
      await this.publishLoginFailed(
        command.email,
        'USER_NOT_FOUND',
        command.ip
      );
      throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(
      command.password,
      existing.passwordHash
    );
    if (!isPasswordValid) {
      await this.publishLoginFailed(
        command.email,
        'INVALID_PASSWORD',
        command.ip
      );
      throw new Error('Invalid password');
    }

    const accessToken = this.jwtTokenService.generateAccessToken(existing);
    const refreshToken = this.jwtTokenService.generateRefreshToken(existing);

    const event: UserLoggedInEvent = {
      type: AUTH_EVENT_TYPES.USER_LOGGED_IN,
      aggregateId: existing.id,
      userId: existing.id,
      email: existing.email,
      ip: command.ip,
      userAgent: command.userAgent,
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);

    return {
      accessToken,
      refreshToken,
      userId: existing.id,
      email: existing.email,
    };
  }

  private async publishLoginFailed(
    email: string,
    reason: LoginFailedEvent['reason'],
    ip?: string
  ) {
    const event: LoginFailedEvent = {
      type: AUTH_EVENT_TYPES.LOGIN_FAILED,
      aggregateId: email,
      email,
      reason,
      ip,
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);
  }
}
