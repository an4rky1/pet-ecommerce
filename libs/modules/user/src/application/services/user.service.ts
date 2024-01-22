import { Injectable, Optional } from '@nestjs/common';
import { User } from '../../domain/entities';
import { UpdateUserDto } from '../dtos/user.dtos';
import { USER_EVENTS } from '@org/shared';

@Injectable()
export class UserService {
  private eventEmitter?: (
    topic: string,
    data: Record<string, unknown>
  ) => Promise<void>;

  constructor(
    @Optional()
    eventEmitter?: (
      topic: string,
      data: Record<string, unknown>
    ) => Promise<void>
  ) {
    this.eventEmitter = eventEmitter;
  }

  async findById(id: string): Promise<User | null> {
    return {
      id,
      email: 'user@example.com',
      name: 'Test User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async findByEmail(_email: string): Promise<User | null> {
    return null;
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user: User = {
      id,
      email: dto.email ?? 'user@example.com',
      name: dto.name ?? 'Test User',
      avatar: dto.avatar ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await this.emitEvent(USER_EVENTS.UPDATED, {
      userId: id,
      changes: dto,
      timestamp: new Date().toISOString(),
    });

    return user;
  }

  async delete(id: string): Promise<boolean> {
    await this.emitEvent(USER_EVENTS.DELETED, {
      userId: id,
      timestamp: new Date().toISOString(),
    });
    return true;
  }

  async list(
    _page: number,
    _limit: number
  ): Promise<{ users: User[]; total: number }> {
    return {
      users: [],
      total: 0,
    };
  }

  private async emitEvent<T>(topic: string, data: T): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter(topic, data as Record<string, unknown>);
    }
  }
}
