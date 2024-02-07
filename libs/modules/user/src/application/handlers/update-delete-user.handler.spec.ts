import { Test } from '@nestjs/testing';
import { IEventPublisher } from '@org/core';
import type { IUserRepository } from '../../domain/ports';
import { UpdateUserCommandHandler, UpdateUserResult } from './update-user.handler';
import { UpdateUserCommand } from '../commands/update-user.command';
import { DeleteUserCommandHandler } from './delete-user.handler';
import { DeleteUserCommand } from '../commands/delete-user.command';

const mockUserRepo: Partial<IUserRepository> = {
  findById: jest.fn(),
  save: jest.fn(),
  delete: jest.fn(),
};

const mockEventPublisher: Partial<IEventPublisher> = {
  publish: jest.fn(),
};

describe('UpdateUserCommandHandler', () => {
  let handler: UpdateUserCommandHandler;
  let userRepo: IUserRepository;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UpdateUserCommandHandler,
        { provide: 'IUserRepository', useValue: mockUserRepo },
        { provide: IEventPublisher, useValue: mockEventPublisher },
      ],
    })
      .overrideProvider('IUserRepository')
      .useValue(mockUserRepo)
      .compile();

    handler = module.get(UpdateUserCommandHandler);
    userRepo = module.get('IUserRepository');
    eventPublisher = module.get(IEventPublisher);
  });

  it('should update user successfully', async () => {
    const existingUser = {
      id: 'user-1',
      email: 'old@example.com',
      name: 'Old Name',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedUser = {
      ...existingUser,
      email: 'new@example.com',
      name: 'New Name',
      avatar: 'https://example.com/avatar.png',
      updatedAt: new Date(),
    };

    jest.spyOn(userRepo, 'findById').mockResolvedValue(existingUser);
    jest.spyOn(userRepo, 'save').mockResolvedValue(updatedUser);

    const command = new UpdateUserCommand('user-1', 'New Name', 'new@example.com', 'https://example.com/avatar.png');
    const result: UpdateUserResult = await handler.execute(command);

    expect(result).toEqual({
      id: 'user-1',
      email: 'new@example.com',
      name: 'New Name',
      avatar: 'https://example.com/avatar.png',
      updatedAt: updatedUser.updatedAt,
    });
  });

  it('should throw error when user not found', async () => {
    jest.spyOn(userRepo, 'findById').mockResolvedValue(null);

    const command = new UpdateUserCommand('non-existent', 'Name', 'email@test.com');

    await expect(handler.execute(command)).rejects.toThrow('User not found');
  });

  it('should publish UserUpdatedDomainEvent', async () => {
    const existingUser = {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(userRepo, 'findById').mockResolvedValue(existingUser);
    jest.spyOn(userRepo, 'save').mockResolvedValue(existingUser);

    const command = new UpdateUserCommand('user-1', 'New Name', 'new@example.com');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: expect.any(String),
        userId: 'user-1',
        changes: expect.any(Object),
      })
    );
  });
});

describe('DeleteUserCommandHandler', () => {
  let handler: DeleteUserCommandHandler;
  let userRepo: IUserRepository;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        DeleteUserCommandHandler,
        { provide: 'IUserRepository', useValue: mockUserRepo },
        { provide: IEventPublisher, useValue: mockEventPublisher },
      ],
    })
      .overrideProvider('IUserRepository')
      .useValue(mockUserRepo)
      .compile();

    handler = module.get(DeleteUserCommandHandler);
    userRepo = module.get('IUserRepository');
    eventPublisher = module.get(IEventPublisher);
  });

  it('should delete user successfully', async () => {
    const existingUser = {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(userRepo, 'findById').mockResolvedValue(existingUser);
    jest.spyOn(userRepo, 'delete').mockResolvedValue();

    const command = new DeleteUserCommand('user-1');
    await handler.execute(command);

    expect(userRepo.delete).toHaveBeenCalledWith('user-1');
  });

  it('should throw error when user not found', async () => {
    jest.spyOn(userRepo, 'findById').mockResolvedValue(null);

    const command = new DeleteUserCommand('non-existent');

    await expect(handler.execute(command)).rejects.toThrow('User not found');
  });

  it('should publish UserDeletedDomainEvent', async () => {
    const existingUser = {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(userRepo, 'findById').mockResolvedValue(existingUser);

    const command = new DeleteUserCommand('user-1');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: expect.any(String),
        userId: 'user-1',
      })
    );
  });
});
