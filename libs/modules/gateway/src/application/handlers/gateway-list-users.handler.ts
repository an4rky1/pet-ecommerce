import { Injectable } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GatewayListUsersQuery } from '../queries/gateway-list-users.query';
import { UserGrpcClient } from '../../infrastructure/clients/user-grpc.client';

export interface GatewayListUsersResult {
  users: Array<{ id: string; email: string; name: string }>;
  total: number;
  page: number;
  limit: number;
}

@Injectable()
@QueryHandler(GatewayListUsersQuery)
export class GatewayListUsersQueryHandler implements IQueryHandler<GatewayListUsersQuery, GatewayListUsersResult> {
  constructor(private readonly userGrpc: UserGrpcClient) {}

  async execute(query: GatewayListUsersQuery): Promise<GatewayListUsersResult> {
    try {
      return await this.userGrpc.listUsers(query.page, query.limit);
    } catch {
      return { users: [], total: 0, page: query.page, limit: query.limit };
    }
  }
}
