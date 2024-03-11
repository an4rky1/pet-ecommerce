import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Injectable } from '@nestjs/common';
import { GatewayGetProductByIdQuery } from '../queries/gateway-get-product-by-id.query';
import { ProductGrpcClient } from '../../infrastructure/clients/product-grpc.client';

export interface GatewayProductResult {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
@QueryHandler(GatewayGetProductByIdQuery)
export class GatewayGetProductByIdQueryHandler implements IQueryHandler<GatewayGetProductByIdQuery, GatewayProductResult | null> {
  constructor(private readonly productGrpc: ProductGrpcClient) {}

  async execute(query: GatewayGetProductByIdQuery): Promise<GatewayProductResult | null> {
    try {
      return await this.productGrpc.getProductById(query.productId);
    } catch {
      return null;
    }
  }
}