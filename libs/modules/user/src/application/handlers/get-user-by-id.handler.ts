import { Injectable } from '@nestjs/common';
import { IQueryHandler } from '@org/core';
import { GetUserByIdQuery } from '../queries/get-user-by-id.query';
import type { IUserRepository } from '../../domain/ports';
import { User } from '../../domain/entities';

@Injectable()
export class GetUserByIdQueryHandler
  implements IQueryHandler<GetUserByIdQuery, User | null>
{
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(query: GetUserByIdQuery): Promise<User | null> {
    return this.userRepo.findById(query.userId);
  }
}
