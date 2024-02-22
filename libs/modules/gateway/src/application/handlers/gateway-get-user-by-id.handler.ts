import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { GatewayGetUserByIdQuery } from '../queries/gateway-get-user-by-id.query';
import { UserGrpcClient } from '../../infrastructure/clients/user-grpc.client';

export interface GatewayUserResult {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
@QueryHandler(GatewayGetUserByIdQuery)
export class GatewayGetUserByIdQueryHandler implements IQueryHandler<GatewayGetUserByIdQuery, GatewayUserResult | null> {
  constructor(private readonly userGrpc: UserGrpcClient) {}

  async execute(query: GatewayGetUserByIdQuery): Promise<GatewayUserResult | null> {
    try {
      return await firstValueFrom(this.userGrpc.getUserById(query.userId));
    } catch {
      return null;
    }
  }
}
