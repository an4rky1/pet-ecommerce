import { Test, TestingModule } from '@nestjs/testing';
import { IUserRepository } from '../../domain/ports';
import { ListUsersQuery } from '../../application/queries/list-users.query';
import { ListUsersHandler } from '../../application/handlers';

describe('ListUsersHandler', () => {
  let handler: ListUsersHandler;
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
        ListUsersHandler,
        { provide: IUserRepository, useValue: mockRepo },
      ],
    }).compile();

    handler = module.get<ListUsersHandler>(ListUsersHandler);
  });

  it('should return paginated empty list when no users', async () => {
    const query = new ListUsersQuery(1, 20);
    const result = await handler.execute(query);

    expect(result).toEqual({
      users: [],
      total: 0,
      page: 1,
      limit: 20,
    });
  });

  it('should return correct page and limit', async () => {
    const query = new ListUsersQuery(3, 10);
    const result = await handler.execute(query);

    expect(result.meta.page).toBe(3);
    expect(result.meta.limit).toBe(10);
  });
});
