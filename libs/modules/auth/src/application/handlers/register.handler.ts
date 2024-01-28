import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ICredentialsRepository, IEventPublisher, ICommandHandler } from '@org/core';
import { RegisterCommand } from '../commands/register.command';
import { JwtTokenService, TokenService } from '../../application/services';

export interface RegisterResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
}

@Injectable()
export class RegisterCommandHandler implements ICommandHandler<RegisterCommand, RegisterResult> {
  private readonly bcryptRounds = 12;

  constructor(
    private readonly credentialsRepo: ICredentialsRepository,
    private readonly jwtTokenService: JwtTokenService,
    private readonly tokenService: TokenService,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: RegisterCommand): Promise<RegisterResult> {
    const existing = await this.credentialsRepo.findByEmail(command.email);
    if (existing) {
      throw new Error('Email already registered');
    }

    const passwordHash = await bcrypt.hash(command.password, this.bcryptRounds);

    const user = await this.credentialsRepo.create({
      id: crypto.randomUUID(),
      email: command.email,
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const accessToken = this.jwtTokenService.generateAccessToken(user);
    const refreshToken = this.jwtTokenService.generateRefreshToken(user);

    await this.eventPublisher.publish({
      type: 'user.registered',
      userId: user.id,
      email: user.email,
      name: command.name,
      timestamp: new Date(),
    });

    return {
      accessToken,
      refreshToken,
      userId: user.id,
      email: user.email,
    };
  }
}
