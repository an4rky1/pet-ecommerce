import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus } from '@nestjs/cqrs';
import { RegisterCommand } from '../../application/commands';
import { IUserAccountRepository, IDomainEventPublisher } from '../../domain/ports';
import { UserAccount } from '../../domain/aggregates';
import { RegisterHandler } from '../../application/handlers';

describe('RegisterHandler', () => {
  let handler: RegisterHandler;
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
        RegisterHandler,
        { provide: IUserAccountRepository, useValue: mockRepo },
        { provide: IDomainEventPublisher, useValue: mockPublisher },
      ],
    }).compile();

    handler = module.get<RegisterHandler>(RegisterHandler);
  });

  it('should register a new user and publish events', async () => {
    mockRepo.findByEmail.mockResolvedValue(null);

    const command = new RegisterCommand('test@example.com', 'hashed_password');
    const result = await handler.execute(command);

    expect(mockRepo.findByEmail).toHaveBeenCalledWith('test@example.com');
    expect(mockRepo.save).toHaveBeenCalledWith(expect.any(UserAccount));
    expect(mockPublisher.publishMany).toHaveBeenCalled();
    expect(result.userId).toBeDefined();
  });

  it('should throw if user already exists', async () => {
    mockRepo.findByEmail.mockResolvedValue({} as any);

    const command = new RegisterCommand('test@example.com', 'hashed_password');

    await expect(handler.execute(command)).rejects.toThrow('User already exists');
    expect(mockRepo.save).not.toHaveBeenCalled();
  });
});
