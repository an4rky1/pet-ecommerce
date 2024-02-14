import { Test, TestingModule } from '@nestjs/testing';
import { IUserAccountRepository, IDomainEventPublisher } from '../../domain/ports';
import { UserAccount } from '../../domain/aggregates';
import { LogoutCommand } from '../../application/commands';
import { LogoutHandler } from '../../application/handlers';

describe('LogoutHandler', () => {
  let handler: LogoutHandler;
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
        LogoutHandler,
        { provide: IUserAccountRepository, useValue: mockRepo },
        { provide: IDomainEventPublisher, useValue: mockPublisher },
      ],
    }).compile();

    handler = module.get<LogoutHandler>(LogoutHandler);
  });

  it('should logout user and revoke session', async () => {
    const userAccount = UserAccount.register('test@example.com', 'hashed_password');
    userAccount.login('hashed_password', {} as any, 'refresh_hash', {} as any, {} as any, 1000);
    const sessionId = userAccount.getActiveSessions()[0].id.toString();

    mockRepo.findById.mockResolvedValue(userAccount);

    const command = new LogoutCommand(userAccount.getId(), sessionId);
    await handler.execute(command);

    expect(mockRepo.save).toHaveBeenCalled();
    expect(mockPublisher.publishMany).toHaveBeenCalled();
  });

  it('should throw if user not found', async () => {
    mockRepo.findById.mockResolvedValue(null);

    const command = new LogoutCommand('nonexistent', 'session_123');

    await expect(handler.execute(command)).rejects.toThrow('User not found');
  });
});
