import { Injectable } from '@nestjs/common';
import { User } from '../../domain/entities';

@Injectable()
export class UserRepository {
  async findById(id: string): Promise<User | null> {
    return null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return null;
  }

  async create(data: { email: string; name: string }): Promise<User> {
    return {
      id: '1',
      email: data.email,
      name: data.name,
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    return {
      id,
      email: data.email ?? 'user@example.com',
      name: data.name ?? 'Test User',
      avatar: data.avatar ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async delete(id: string): Promise<boolean> {
    return true;
  }

  async count(): Promise<number> {
    return 0;
  }
}
