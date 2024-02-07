import { Injectable } from '@nestjs/common';
import { IQueryHandler } from '@org/core';
import { GetProfileByUserIdQuery } from '../queries/get-profile-by-user-id.query';
import type { IProfileRepository } from '../../domain/ports';
import { Profile } from '../../domain/entities';

@Injectable()
export class GetProfileByUserIdQueryHandler
  implements IQueryHandler<GetProfileByUserIdQuery, Profile | null>
{
  constructor(private readonly profileRepo: IProfileRepository) {}

  async execute(query: GetProfileByUserIdQuery): Promise<Profile | null> {
    return this.profileRepo.findByUserId(query.userId);
  }
}
