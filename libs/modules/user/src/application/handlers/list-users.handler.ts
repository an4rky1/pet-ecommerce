import { Injectable, Inject } from '@nestjs/common';
import { IQueryHandler } from '@org/core';
import { ListUsersQuery } from '../queries/list-users.query';
import { IUserRepository } from '../../domain/ports';
import { User } from '../../domain/entities';

export interface ListUsersResult {
  users: User[];
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class ListUsersQueryHandler
  implements IQueryHandler<ListUsersQuery, ListUsersResult>
{
  constructor(@Inject(IUserRepository) private readonly userRepo: IUserRepository) {}

  async execute(query: ListUsersQuery): Promise<ListUsersResult> {
    const { users, total } = await this.userRepo.list(query.page, query.limit);
    return {
      users,
      total,
      page: query.page,
      limit: query.limit,
    };
  }
}
