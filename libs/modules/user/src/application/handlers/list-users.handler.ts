import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { ListUsersQuery } from '../queries/list-users.query';
import { IUserRepository } from '../../domain/ports';

export interface UserListItem {
  id: string;
  email: string;
  displayName: string | null;
  isActive: boolean;
}

export interface ListUsersResult {
  users: UserListItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

@QueryHandler(ListUsersQuery)
export class ListUsersHandler implements IQueryHandler<
  ListUsersQuery,
  ListUsersResult
> {
  constructor(@Inject(IUserRepository) _userRepo: IUserRepository) {
    /* empty */
  }

  async execute({ page, limit }: ListUsersQuery) {
    return {
      users: [],
      meta: {
        total: 0,
        page,
        limit,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
      },
    };
  }
}
