import { Injectable, Inject } from '@nestjs/common';
import { IQueryHandler } from '@org/core';
import { GetUserByEmailQuery } from '../queries/get-user-by-email.query';
import { IUserRepository } from '../../domain/ports';
import { User } from '../../domain/entities';

@Injectable()
export class GetUserByEmailQueryHandler
  implements IQueryHandler<GetUserByEmailQuery, User | null>
{
  constructor(@Inject(IUserRepository) private readonly userRepo: IUserRepository) {}

  async execute(query: GetUserByEmailQuery): Promise<User | null> {
    return this.userRepo.findByEmail(query.email);
  }
}
