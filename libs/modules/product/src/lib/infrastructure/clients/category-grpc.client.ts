import { Injectable, Inject } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { GrpcCategoryService, GrpcCategoryResponse } from '@org/contracts';

@Injectable()
export class CategoryGrpcClient {
  private client!: GrpcCategoryService;

  constructor(@Inject('CATEGORY_SERVICE') private readonly grpc: ClientGrpc) {}

  onModuleInit(): void {
    this.client = this.grpc.getService<GrpcCategoryService>('CategoryService');
  }

  async getCategoryById(id: string): Promise<GrpcCategoryResponse | null> {
    try {
      return await firstValueFrom(this.client.GetCategoryById({ id }));
    } catch {
      return null;
    }
  }
}
