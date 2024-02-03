import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { ICredentialsRepository, IEventPublisher } from '@org/core';
import { JwtTokenService, TokenService } from '../../application/services';
import { LoginCommandHandler, LoginResult } from '../../application/handlers/login.handler';
import { LoginCommand } from '../../application/commands/login.command';

const mockCredentialsRepo: Partial<ICredentialsRepository> = {
  findByEmail: jest.fn(),
};

const mockJwtTokenService: Partial<JwtTokenService> = {
  generateAccessToken: jest.fn().mockReturnValue('mock-access-token'),
  generateRefreshToken: jest.fn().mockReturnValue('mock-refresh-token'),
};

const mockTokenService: Partial<TokenService> = {};

const mockEventPublisher: Partial<IEventPublisher> = {
  publish: jest.fn(),
};

describe('LoginCommandHandler', () => {
  let handler: LoginCommandHandler;
  let credentialsRepo: ICredentialsRepository;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        LoginCommandHandler,
        { provide: ICredentialsRepository, useFactory: () => mockCredentialsRepo },
        { provide: JwtTokenService, useFactory: () => mockJwtTokenService },
        { provide: TokenService, useFactory: () => mockTokenService },
        { provide: IEventPublisher, useFactory: () => mockEventPublisher },
      ],
    }).compile();

    handler = module.get(LoginCommandHandler);
    credentialsRepo = module.get(ICredentialsRepository);
    eventPublisher = module.get(IEventPublisher);
  });

  it('should login user with valid credentials', async () => {
    const userCredentials = {
      id: 'user-1',
      email: 'test@example.com',
      passwordHash: await bcrypt.hash('password123', 12),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(credentialsRepo, 'findByEmail').mockResolvedValue(userCredentials);

    const command = new LoginCommand('test@example.com', 'password123');
    const result: LoginResult = await handler.execute(command);

    expect(result).toEqual({
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      userId: 'user-1',
      email: 'test@example.com',
    });
  });

  it('should throw error when user not found', async () => {
    jest.spyOn(credentialsRepo, 'findByEmail').mockResolvedValue(null);

    const command = new LoginCommand('unknown@example.com', 'password123');

    await expect(handler.execute(command)).rejects.toThrow('User not found');
  });

  it('should throw error when password is invalid', async () => {
    const userCredentials = {
      id: 'user-1',
      email: 'test@example.com',
      passwordHash: await bcrypt.hash('correct-password', 12),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(credentialsRepo, 'findByEmail').mockResolvedValue(userCredentials);

    const command = new LoginCommand('test@example.com', 'wrong-password');

    await expect(handler.execute(command)).rejects.toThrow('Invalid password');
  });

  it('should publish UserLoggedInEvent on successful login', async () => {
    const userCredentials = {
      id: 'user-1',
      email: 'test@example.com',
      passwordHash: await bcrypt.hash('password123', 12),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(credentialsRepo, 'findByEmail').mockResolvedValue(userCredentials);

    const command = new LoginCommand('test@example.com', 'password123', '192.168.1.1', 'Mozilla/5.0');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: expect.any(String),
        userId: 'user-1',
        email: 'test@example.com',
        ip: '192.168.1.1',
        userAgent: 'Mozilla/5.0',
      })
    );
  });
});
