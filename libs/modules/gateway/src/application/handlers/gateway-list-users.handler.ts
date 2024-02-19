@QueryHandler(GatewayListUsersQuery)
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { IQueryHandler } from '@org/core';
import { GatewayListUsersQuery } from '../queries/gateway-list-users.query';
import { UserGrpcClient } from '../../infrastructure/clients/user-grpc.client';

export interface GatewayListUsersResult {
  users: Array<{ id: string; email: string; name: string }>;
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class GatewayListUsersQueryHandler implements IQueryHandler<GatewayListUsersQuery, GatewayListUsersResult> {
  constructor(private readonly userGrpc: UserGrpcClient) {}

  async execute(query: GatewayListUsersQuery): Promise<GatewayListUsersResult> {
    try {
      return await firstValueFrom(this.userGrpc.listUsers(query.page, query.limit));
    } catch {
      return { users: [], total: 0, page: query.page, limit: query.limit };
    }
  }
}
