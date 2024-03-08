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

 
@QueryHandler(ListUsersQuery)
export class ListUsersHandler implements IQueryHandler<
  ListUsersQuery,
  { users: UserListItem[]; total: number; page: number; limit: number }
> {
   
  constructor(@Inject(IUserRepository) _userRepo: IUserRepository) {
    /* empty */
  }

  async execute({ page, limit }: ListUsersQuery) {
    return {
      users: [],
      total: 0,
      page,
      limit,
    };
  }
}
