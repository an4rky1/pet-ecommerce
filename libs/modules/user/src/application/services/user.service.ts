import { Injectable, Optional } from '@nestjs/common';
import { User } from '../../domain/entities';
import { UpdateUserDto } from '../dtos/user.dtos';
import { IUserRepository } from '../../domain/ports';
import { USER_EVENTS } from '@org/shared';

@Injectable()
export class UserService {
  private eventEmitter?: (
    topic: string,
    data: Record<string, unknown>
  ) => Promise<void>;

  constructor(
    private readonly userRepo: IUserRepository,
    @Optional()
    eventEmitter?: (
      topic: string,
      data: Record<string, unknown>
    ) => Promise<void>
  ) {
    this.eventEmitter = eventEmitter;
  }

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

    await this.emitEvent(USER_EVENTS.UPDATED, {
      userId: id,
      changes: dto,
      timestamp: new Date().toISOString(),
    });

    return saved;
  }

  async delete(id: string): Promise<boolean> {
    const user = await this.userRepo.findById(id);
    if (!user) return false;

    await this.userRepo.delete(id);

    await this.emitEvent(USER_EVENTS.DELETED, {
      userId: id,
      timestamp: new Date().toISOString(),
    });

    return true;
  }

  async list(
    page: number,
    limit: number
  ): Promise<{ users: User[]; total: number }> {
    return this.userRepo.list(page, limit);
  }

  private async emitEvent<T>(topic: string, data: T): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter(topic, data as Record<string, unknown>);
    }
  }
}
