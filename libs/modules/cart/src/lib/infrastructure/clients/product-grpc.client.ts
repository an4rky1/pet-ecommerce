import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  GrpcProductService,
  GrpcProductResponse,
  GrpcListProductsResponse,
} from '@org/contracts';

@Injectable()
export class ProductGrpcClient implements OnModuleInit {
  private client!: GrpcProductService;

  constructor(@Inject('PRODUCT_SERVICE') private readonly grpc: ClientGrpc) {}

  onModuleInit(): void {
    this.client = this.grpc.getService<GrpcProductService>('ProductService');
  }

  async getProductById(id: string): Promise<GrpcProductResponse> {
    return firstValueFrom(this.client.GetProductById({ id }));
  }

  async listProducts(
    page: number,
    limit: number
  ): Promise<GrpcListProductsResponse> {
    return firstValueFrom(this.client.ListProducts({ page, limit }));
  }
}
