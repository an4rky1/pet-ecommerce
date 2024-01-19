import { Injectable } from '@nestjs/common';
import { User } from '../../domain/entities';
import { UpdateUserDto } from '../dtos/user.dtos';

@Injectable()
export class UserService {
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

  async findByEmail(email: string): Promise<User | null> {
    return null;
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    return {
      id,
      email: dto.email ?? 'user@example.com',
      name: dto.name ?? 'Test User',
      avatar: dto.avatar ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async delete(id: string): Promise<boolean> {
    return true;
  }

  async list(page: number, limit: number): Promise<{ users: User[]; total: number }> {
    return {
      users: [],
      total: 0,
    };
  }
}
