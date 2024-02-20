import { Test, TestingModule } from '@nestjs/testing';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';
import { User } from '../../domain/aggregates';
import { GetUserByIdQuery } from '../../application/queries/user.queries';
import { GetUserByIdHandler, UserDto } from '../../application/handlers';

describe('GetUserByIdHandler', () => {
  let handler: GetUserByIdHandler;
  let mockRepo: jest.Mocked<IUserRepository>;

  beforeEach(async () => {
    mockRepo = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetUserByIdHandler,
        { provide: IUserRepository, useValue: mockRepo },
      ],
    }).compile();

    handler = module.get<GetUserByIdHandler>(GetUserByIdHandler);
  });

  it('should return user DTO when user exists', async () => {
    const user = User.create('user-123', 'test@example.com');
    user.updateProfile('John Doe', 'https://example.com/avatar.jpg', 'Bio');
    user.updateSettings('dark', 'ru', false);

    mockRepo.findById.mockResolvedValue(user);

    const query = new GetUserByIdQuery('user-123');
    const result = await handler.execute(query);

    expect(result).toEqual({
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'John Doe',
      avatarUrl: 'https://example.com/avatar.jpg',
      bio: 'Bio',
      theme: 'dark',
      language: 'ru',
      notificationsEnabled: false,
      isActive: true,
    });
  });

  it('should return null when user not found', async () => {
    mockRepo.findById.mockResolvedValue(null);

    const query = new GetUserByIdQuery('nonexistent');
    const result = await handler.execute(query);

    expect(result).toBeNull();
  });
});
