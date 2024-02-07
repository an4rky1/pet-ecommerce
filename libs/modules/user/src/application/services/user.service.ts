import { Injectable } from '@nestjs/common';
import { User } from '../../domain/entities';
import { UpdateUserDto } from '../dtos/user.dtos';
import type { IUserRepository } from '../../domain/ports';

@Injectable()
export class UserService {
  constructor(private readonly userRepo: IUserRepository) {}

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

    return saved;
  }

  async delete(id: string): Promise<boolean> {
    const user = await this.userRepo.findById(id);
    if (!user) return false;

    await this.userRepo.delete(id);

    return true;
  }

  async list(
    page: number,
    limit: number
  ): Promise<{ users: User[]; total: number }> {
    return this.userRepo.list(page, limit);
  }
}
