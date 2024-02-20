import { Test, TestingModule } from '@nestjs/testing';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';
import { User } from '../../domain/aggregates';
import { DeactivateUserCommand } from '../../application/commands';
import { DeactivateUserHandler } from '../../application/handlers';

describe('DeactivateUserHandler', () => {
  let handler: DeactivateUserHandler;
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
        DeactivateUserHandler,
        { provide: IUserRepository, useValue: mockRepo },
        { provide: IDomainEventPublisher, useValue: mockPublisher },
      ],
    }).compile();

    handler = module.get<DeactivateUserHandler>(DeactivateUserHandler);
  });

  it('should deactivate user and publish events', async () => {
    const user = User.create('user-123', 'test@example.com');
    mockRepo.findById.mockResolvedValue(user);

    const command = new DeactivateUserCommand('user-123');
    await handler.execute(command);

    expect(mockRepo.save).toHaveBeenCalled();
    expect(mockPublisher.publishMany).toHaveBeenCalled();
  });

  it('should throw if user not found', async () => {
    mockRepo.findById.mockResolvedValue(null);

    const command = new DeactivateUserCommand('nonexistent');

    await expect(handler.execute(command)).rejects.toThrow('User not found');
  });
});
