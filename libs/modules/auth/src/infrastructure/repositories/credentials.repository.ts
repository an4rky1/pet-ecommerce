import { Injectable } from '@nestjs/common';
import { UserCredentials } from '../../domain/entities';

@Injectable()
export class CredentialsRepository {
  async findByEmail(email: string): Promise<UserCredentials | null> {
    return null;
  }

  async create(data: { email: string; passwordHash: string }): Promise<UserCredentials> {
    return {
      id: '1',
      email: data.email,
      passwordHash: data.passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    return;
  }
}
