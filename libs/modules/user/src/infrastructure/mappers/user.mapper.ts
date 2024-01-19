import { User } from '../../domain/entities';

export class UserMapper {
  static toResponse(user: User): Record<string, unknown> {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  static toEntity(data: Record<string, unknown>): User {
    return {
      id: data.id as string,
      email: data.email as string,
      name: data.name as string,
      avatar: (data.avatar as string) ?? null,
      createdAt: new Date(data.createdAt as string),
      updatedAt: new Date(data.updatedAt as string),
    };
  }
}
