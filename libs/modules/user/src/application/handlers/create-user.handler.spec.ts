import { Test, TestingModule } from '@nestjs/testing';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';
import { User } from '../../domain/aggregates';
import { CreateUserCommand } from '../../application/commands';
import { CreateUserHandler } from '../../application/handlers';

describe('CreateUserHandler', () => {
  let handler: CreateUserHandler;
  let mockRepo: jest.Mocked<IUserRepository>;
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
        CreateUserHandler,
        { provide: IUserRepository, useValue: mockRepo },
        { provide: IDomainEventPublisher, useValue: mockPublisher },
      ],
    }).compile();

    handler = module.get<CreateUserHandler>(CreateUserHandler);
  });

  it('should create new user and publish events', async () => {
    mockRepo.findById.mockResolvedValue(null);

    const command = new CreateUserCommand('user-123', 'test@example.com');
    const result = await handler.execute(command);

    expect(mockRepo.save).toHaveBeenCalledWith(expect.any(User));
    expect(mockPublisher.publishMany).toHaveBeenCalled();
    expect(result.userId).toBe('user-123');
  });

  it('should return userId if user already exists', async () => {
    mockRepo.findById.mockResolvedValue({} as any);

    const command = new CreateUserCommand('user-123', 'test@example.com');
    const result = await handler.execute(command);

    expect(result.userId).toBe('user-123');
    expect(mockRepo.save).not.toHaveBeenCalled();
  });
});
