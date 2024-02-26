import { Test, TestingModule } from '@nestjs/testing';
import { IUserAccountRepository, IDomainEventPublisher } from '../../domain/ports';
import { UserAccount } from '../../domain/aggregates';
import { LoginCommand } from '../../application/commands';
import { LoginHandler } from '../../application/handlers';

describe('LoginHandler', () => {
  let handler: LoginHandler;
  let mockRepo: jest.Mocked<IUserAccountRepository>;
  let mockPublisher: jest.Mocked<IDomainEventPublisher>;

  beforeEach(async () => {
    mockRepo = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };

    mockPublisher = {
      publish: jest.fn(),
      publishMany: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoginHandler,
        { provide: IUserAccountRepository, useValue: mockRepo },
        { provide: IDomainEventPublisher, useValue: mockPublisher },
      ],
    }).compile();

    handler = module.get<LoginHandler>(LoginHandler);
  });

  it('should login existing user and create session', async () => {
    const userAccount = UserAccount.register('test@example.com', 'hashed_password');
    mockRepo.findByEmail.mockResolvedValue(userAccount);

    const command = new LoginCommand(
      'test@example.com',
      'hashed_password',
      'token_abc123',
      'refresh_hash_456',
      { userAgent: 'Chrome', deviceName: 'MacBook', os: 'macOS', browser: 'Chrome' },
      { ip: '127.0.0.1' },
    );

    const result = await handler.execute(command);

    expect(mockRepo.save).toHaveBeenCalled();
    expect(mockPublisher.publishMany).toHaveBeenCalled();
    expect(result.userId).toBeDefined();
    expect(result.email).toBe('test@example.com');
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
  });

  it('should throw if user not found', async () => {
    mockRepo.findByEmail.mockResolvedValue(null);

    const command = new LoginCommand(
      'unknown@example.com',
      'password',
      'token',
      'refresh',
      { userAgent: '', deviceName: '', os: '', browser: '' },
      { ip: '127.0.0.1' },
    );

    await expect(handler.execute(command)).rejects.toThrow('User not found');
  });
});
