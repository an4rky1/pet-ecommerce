import { Injectable, Inject } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { IEventPublisher, ICommandHandler } from '@org/core';
import { RegisterCommand } from '../commands/register.command';
import { JwtTokenService } from '../services/jwt-token.service';
import { ICredentialsRepository } from '../../domain/ports';
import { AUTH_EVENT_TYPES, UserRegisteredEvent } from '@org/contracts';

export interface RegisterResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
}

@Injectable()
export class RegisterCommandHandler
  implements ICommandHandler<RegisterCommand, RegisterResult>
{
  private readonly bcryptRounds = 12;

  constructor(
    @Inject(ICredentialsRepository) private readonly credentialsRepo: ICredentialsRepository,
    private readonly jwtTokenService: JwtTokenService,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher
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

    const event: UserRegisteredEvent = {
      type: AUTH_EVENT_TYPES.USER_REGISTERED,
      aggregateId: user.id,
      userId: user.id,
      email: user.email,
      name: command.name,
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);

    return {
      accessToken,
      refreshToken,
      userId: user.id,
      email: user.email,
    };
  }
}
