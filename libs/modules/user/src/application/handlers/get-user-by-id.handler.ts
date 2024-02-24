import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetUserByIdQuery } from '../queries/user.queries';
import { IUserRepository } from '../../domain/ports';

export interface UserDto {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string;
  theme: string;
  language: string;
  notificationsEnabled: boolean;
  isActive: boolean;
}

@QueryHandler(GetUserByIdQuery)
export class GetUserByIdHandler implements IQueryHandler<GetUserByIdQuery, UserDto | null> {
  constructor(@Inject(IUserRepository) private readonly userRepo: IUserRepository) {}

  async execute({ userId }: GetUserByIdQuery): Promise<UserDto | null> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      return null;
    }

    const profile = user.getProfile();
    const settings = user.getSettings();

    return {
      id: user.getId(),
      email: user.getEmail(),
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
      bio: profile.bio,
      theme: settings.theme,
      language: settings.language,
      notificationsEnabled: settings.notificationsEnabled,
      isActive: user.getIsActive(),
    };
  }
}
