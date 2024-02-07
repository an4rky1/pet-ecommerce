import { Test } from '@nestjs/testing';
import { IEventPublisher } from '@org/core';
import { JwtTokenService } from '../services/jwt-token.service';
import { ICredentialsRepository, ISessionRepository } from '../../domain/ports';
import { RegisterCommandHandler, RegisterResult } from './register.handler';
import { RegisterCommand } from '../commands/register.command';
import { LogoutCommandHandler } from './logout.handler';
import { LogoutCommand } from '../commands/logout.command';

const mockCredentialsRepo: Partial<ICredentialsRepository> = {
  findByEmail: jest.fn(),
  create: jest.fn(),
};

const mockSessionRepo: Partial<ISessionRepository> = {
  findByRefreshToken: jest.fn(),
  revoke: jest.fn(),
  revokeByUserId: jest.fn(),
};

const mockJwtTokenService: Partial<JwtTokenService> = {
  generateAccessToken: jest.fn().mockReturnValue('mock-access-token'),
  generateRefreshToken: jest.fn().mockReturnValue('mock-refresh-token'),
};

const mockEventPublisher: Partial<IEventPublisher> = {
  publish: jest.fn(),
};

describe('RegisterCommandHandler', () => {
  let handler: RegisterCommandHandler;
  let credentialsRepo: ICredentialsRepository;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        RegisterCommandHandler,
        { provide: ICredentialsRepository, useValue: mockCredentialsRepo },
        { provide: JwtTokenService, useValue: mockJwtTokenService },
        { provide: IEventPublisher, useValue: mockEventPublisher },
      ],
    }).compile();

    handler = module.get(RegisterCommandHandler);
    credentialsRepo = module.get(ICredentialsRepository);
    eventPublisher = module.get(IEventPublisher);
  });

  it('should register new user successfully', async () => {
    const newUser = {
      id: 'new-user-1',
      email: 'new@example.com',
      passwordHash: 'hashed-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(credentialsRepo, 'findByEmail').mockResolvedValue(null);
    jest.spyOn(credentialsRepo, 'create').mockResolvedValue(newUser);

    const command = new RegisterCommand('new@example.com', 'password123', 'Test User');
    const result: RegisterResult = await handler.execute(command);

    expect(result).toEqual({
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      userId: 'new-user-1',
      email: 'new@example.com',
    });
  });

  it('should throw error when email already registered', async () => {
    const existingUser = {
      id: 'existing-1',
      email: 'existing@example.com',
      passwordHash: 'hashed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(credentialsRepo, 'findByEmail').mockResolvedValue(existingUser);

    const command = new RegisterCommand('existing@example.com', 'password123', 'Test User');

    await expect(handler.execute(command)).rejects.toThrow('Email already registered');
  });

  it('should publish UserRegisteredEvent on successful registration', async () => {
    const newUser = {
      id: 'new-user-1',
      email: 'new@example.com',
      passwordHash: 'hashed-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(credentialsRepo, 'findByEmail').mockResolvedValue(null);
    jest.spyOn(credentialsRepo, 'create').mockResolvedValue(newUser);

    const command = new RegisterCommand('new@example.com', 'password123', 'Test User');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: expect.any(String),
        userId: 'new-user-1',
        email: 'new@example.com',
        name: 'Test User',
      })
    );
  });
});

describe('LogoutCommandHandler', () => {
  let handler: LogoutCommandHandler;
  let sessionRepo: ISessionRepository;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        LogoutCommandHandler,
        { provide: ISessionRepository, useValue: mockSessionRepo },
        { provide: IEventPublisher, useValue: mockEventPublisher },
      ],
    }).compile();

    handler = module.get(LogoutCommandHandler);
    sessionRepo = module.get(ISessionRepository);
    eventPublisher = module.get(IEventPublisher);
  });

  it('should revoke session by refresh token', async () => {
    const session = {
      id: 'session-1',
      userId: 'user-1',
      refreshToken: 'refresh-token',
      userAgent: 'Mozilla',
      ip: '127.0.0.1',
      expiresAt: new Date(),
      createdAt: new Date(),
    };

    jest.spyOn(sessionRepo, 'findByRefreshToken').mockResolvedValue(session);

    const command = new LogoutCommand('user-1', 'refresh-token');
    await handler.execute(command);

    expect(sessionRepo.revoke).toHaveBeenCalledWith('session-1');
  });

  it('should revoke all sessions by user id when no refresh token', async () => {
    const command = new LogoutCommand('user-1');
    await handler.execute(command);

    expect(sessionRepo.revokeByUserId).toHaveBeenCalledWith('user-1');
  });

  it('should publish UserLoggedOutEvent on logout', async () => {
    const command = new LogoutCommand('user-1');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: expect.any(String),
        userId: 'user-1',
      })
    );
  });
});
