import { Test, TestingModule } from '@nestjs/testing';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';
import { User } from '../../domain/aggregates';
import { UpdateProfileCommand } from '../../application/commands';
import { UpdateProfileHandler } from '../../application/handlers';

describe('UpdateProfileHandler', () => {
  let handler: UpdateProfileHandler;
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
        UpdateProfileHandler,
        { provide: IUserRepository, useValue: mockRepo },
        { provide: IDomainEventPublisher, useValue: mockPublisher },
      ],
    }).compile();

    handler = module.get<UpdateProfileHandler>(UpdateProfileHandler);
  });

  it('should update user profile with display name and bio', async () => {
    const user = User.create('user-123', 'test@example.com');
    mockRepo.findById.mockResolvedValue(user);

    const command = new UpdateProfileCommand('user-123', 'John Doe', null, 'Developer');
    await handler.execute(command);

    expect(mockRepo.save).toHaveBeenCalled();
    expect(mockPublisher.publishMany).toHaveBeenCalled();
  });

  it('should throw if user not found', async () => {
    mockRepo.findById.mockResolvedValue(null);

    const command = new UpdateProfileCommand('nonexistent', 'Name', null, 'Bio');

    await expect(handler.execute(command)).rejects.toThrow('User not found');
  });
});
