import { Injectable, Optional, Inject } from '@nestjs/common';
import { User } from '../../domain/entities';
import { UpdateUserDto } from '../dtos/user.dtos';
import { IUserRepository } from '../../domain/ports';
import { USER_EVENT_TYPES, UserUpdatedDomainEvent, UserDeletedDomainEvent } from '@org/contracts';
import { IEventPublisher } from '@org/core';

@Injectable()
export class UserService {
  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Optional() @Inject(IEventPublisher) private readonly eventPublisher?: IEventPublisher,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.userRepo.findById(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findByEmail(email);
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    user.name = dto.name ?? user.name;
    user.email = dto.email ?? user.email;
    user.avatar = dto.avatar ?? user.avatar;
    user.updatedAt = new Date();

    const saved = await this.userRepo.save(user);

    if (this.eventPublisher) {
      const event: UserUpdatedDomainEvent = {
        type: USER_EVENT_TYPES.USER_UPDATED,
        aggregateId: saved.id,
        userId: saved.id,
        changes: { name: saved.name, email: saved.email, avatar: saved.avatar },
        occurredAt: new Date().toISOString(),
      };
      await this.eventPublisher.publish(event);
    }

    return saved;
  }

  async delete(id: string): Promise<boolean> {
    const user = await this.userRepo.findById(id);
    if (!user) return false;

    await this.userRepo.delete(id);

    if (this.eventPublisher) {
      const event: UserDeletedDomainEvent = {
        type: USER_EVENT_TYPES.USER_DELETED,
        aggregateId: id,
        userId: id,
        occurredAt: new Date().toISOString(),
      };
      await this.eventPublisher.publish(event);
    }

    return true;
  }

  async list(
    page: number,
    limit: number
  ): Promise<{ users: User[]; total: number }> {
    return this.userRepo.list(page, limit);
  }
}
