import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ICredentialsRepository, IEventPublisher, ICommandHandler } from '@org/core';
import { LoginCommand } from '../commands/login.command';
import { JwtTokenService, TokenService } from '../../application/services';

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
}

@Injectable()
export class LoginCommandHandler implements ICommandHandler<LoginCommand, LoginResult> {
  constructor(
    private readonly credentialsRepo: ICredentialsRepository,
    private readonly jwtTokenService: JwtTokenService,
    private readonly tokenService: TokenService,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const existing = await this.credentialsRepo.findByEmail(command.email);
    if (!existing) {
      throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(command.password, existing.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    const tokens = await this.tokenService.generate(existing.id, existing.email);
    const accessToken = this.jwtTokenService.generateAccessToken(existing);
    const refreshToken = this.jwtTokenService.generateRefreshToken(existing);

    await this.eventPublisher.publish({
      type: 'user.logged_in',
      userId: existing.id,
      email: existing.email,
      timestamp: new Date(),
      ip: command.ip,
      userAgent: command.userAgent,
    });

    return {
      accessToken,
      refreshToken,
      userId: existing.id,
      email: existing.email,
    };
  }
}
