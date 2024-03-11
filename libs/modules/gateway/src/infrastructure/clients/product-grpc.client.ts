import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { GrpcProductService, GrpcProductResponse, GrpcListProductsResponse, GrpcDeleteProductResponse } from '@org/contracts';

@Injectable()
export class ProductGrpcClient implements OnModuleInit {
  private client: GrpcProductService;

  constructor(
    @Inject('PRODUCT_SERVICE') private readonly grpc: ClientGrpc,
  ) {}

  onModuleInit(): void {
    this.client = this.grpc.getService<GrpcProductService>('ProductService');
  }

  async getProductById(id: string): Promise<GrpcProductResponse> {
    return firstValueFrom(this.client.GetProductById({ id }));
  }

  async listProducts(page: number, limit: number): Promise<GrpcListProductsResponse> {
    return firstValueFrom(this.client.ListProducts({ page, limit }));
  }

  async createProduct(data: { name: string; description: string; price: number; sku: string; stock: number }): Promise<GrpcProductResponse> {
    return firstValueFrom(this.client.CreateProduct(data));
  }

  async updateProduct(id: string, data: { name?: string; description?: string; price?: number; sku?: string; stock?: number }): Promise<GrpcProductResponse> {
    return firstValueFrom(this.client.UpdateProduct({ id, ...data }));
  }

  async deleteProduct(id: string): Promise<GrpcDeleteProductResponse> {
    return firstValueFrom(this.client.DeleteProduct({ id }));
  }
}