import { Test } from '@nestjs/testing';
import type { IUserRepository } from '../../domain/ports';
import { GetUserByIdQueryHandler } from './get-user-by-id.handler';
import { GetUserByIdQuery } from '../queries/get-user-by-id.query';
import { GetUserByEmailQueryHandler } from './get-user-by-email.handler';
import { GetUserByEmailQuery } from '../queries/get-user-by-email.query';
import { ListUsersQueryHandler, ListUsersResult } from './list-users.handler';
import { ListUsersQuery } from '../queries/list-users.query';

const mockUserRepo: Partial<IUserRepository> = {
  findById: jest.fn(),
  findByEmail: jest.fn(),
  list: jest.fn(),
};

describe('GetUserByIdQueryHandler', () => {
  let handler: GetUserByIdQueryHandler;
  let userRepo: IUserRepository;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        GetUserByIdQueryHandler,
        { provide: 'IUserRepository', useValue: mockUserRepo },
      ],
    })
      .overrideProvider('IUserRepository')
      .useValue(mockUserRepo)
      .compile();

    handler = module.get(GetUserByIdQueryHandler);
    userRepo = module.get('IUserRepository');
  });

  it('should return user by id', async () => {
    const user = {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(userRepo, 'findById').mockResolvedValue(user);

    const query = new GetUserByIdQuery('user-1');
    const result = await handler.execute(query);

    expect(result).toEqual(user);
  });

  it('should return null when user not found', async () => {
    jest.spyOn(userRepo, 'findById').mockResolvedValue(null);

    const query = new GetUserByIdQuery('non-existent');
    const result = await handler.execute(query);

    expect(result).toBeNull();
  });
});

describe('GetUserByEmailQueryHandler', () => {
  let handler: GetUserByEmailQueryHandler;
  let userRepo: IUserRepository;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        GetUserByEmailQueryHandler,
        { provide: 'IUserRepository', useValue: mockUserRepo },
      ],
    })
      .overrideProvider('IUserRepository')
      .useValue(mockUserRepo)
      .compile();

    handler = module.get(GetUserByEmailQueryHandler);
    userRepo = module.get('IUserRepository');
  });

  it('should return user by email', async () => {
    const user = {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(userRepo, 'findByEmail').mockResolvedValue(user);

    const query = new GetUserByEmailQuery('test@example.com');
    const result = await handler.execute(query);

    expect(result).toEqual(user);
    expect(userRepo.findByEmail).toHaveBeenCalledWith('test@example.com');
  });

  it('should return null when user not found by email', async () => {
    jest.spyOn(userRepo, 'findByEmail').mockResolvedValue(null);

    const query = new GetUserByEmailQuery('unknown@example.com');
    const result = await handler.execute(query);

    expect(result).toBeNull();
  });
});

describe('ListUsersQueryHandler', () => {
  let handler: ListUsersQueryHandler;
  let userRepo: IUserRepository;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ListUsersQueryHandler,
        { provide: 'IUserRepository', useValue: mockUserRepo },
      ],
    })
      .overrideProvider('IUserRepository')
      .useValue(mockUserRepo)
      .compile();

    handler = module.get(ListUsersQueryHandler);
    userRepo = module.get('IUserRepository');
  });

  it('should return paginated users list', async () => {
    const users = [
      {
        id: 'user-1',
        email: 'user1@example.com',
        name: 'User 1',
        avatar: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'user-2',
        email: 'user2@example.com',
        name: 'User 2',
        avatar: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    jest.spyOn(userRepo, 'list').mockResolvedValue({ users, total: 2 });

    const query = new ListUsersQuery(1, 20);
    const result: ListUsersResult = await handler.execute(query);

    expect(result.users).toEqual(users);
    expect(result.meta.total).toBe(2);
    expect(result.meta.page).toBe(1);
    expect(result.meta.limit).toBe(20);
  });

  it('should return empty list when no users', async () => {
    jest.spyOn(userRepo, 'list').mockResolvedValue({ users: [], total: 0 });

    const query = new ListUsersQuery(1, 20);
    const result: ListUsersResult = await handler.execute(query);

    expect(result.users).toEqual([]);
    expect(result.meta.total).toBe(0);
  });
});
