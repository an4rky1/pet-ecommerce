import { Test, TestingModule } from '@nestjs/testing';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';
import { User } from '../../domain/aggregates';
import { UpdateSettingsCommand } from '../../application/commands';
import { UpdateSettingsHandler } from '../../application/handlers';

describe('UpdateSettingsHandler', () => {
  let handler: UpdateSettingsHandler;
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
        UpdateSettingsHandler,
        { provide: IUserRepository, useValue: mockRepo },
        { provide: IDomainEventPublisher, useValue: mockPublisher },
      ],
    }).compile();

    handler = module.get<UpdateSettingsHandler>(UpdateSettingsHandler);
  });

  it('should update user settings', async () => {
    const user = User.create('user-123', 'test@example.com');
    mockRepo.findById.mockResolvedValue(user);

    const command = new UpdateSettingsCommand('user-123', 'dark', 'ru', false);
    await handler.execute(command);

    expect(mockRepo.save).toHaveBeenCalled();
    expect(mockPublisher.publishMany).toHaveBeenCalled();
  });

  it('should throw if user not found', async () => {
    mockRepo.findById.mockResolvedValue(null);

    const command = new UpdateSettingsCommand('nonexistent', 'dark', 'ru', false);

    await expect(handler.execute(command)).rejects.toThrow('User not found');
  });
});
