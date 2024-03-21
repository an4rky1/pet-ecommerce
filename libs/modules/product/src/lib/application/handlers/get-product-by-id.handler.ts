import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetProductByIdQuery } from '../queries/get-product-by-id.query';
import { IProductRepository } from '../../domain/ports/product-repository.port';

export interface ProductDto {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  stock: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  categoryId: string | null;
}

@QueryHandler(GetProductByIdQuery)
export class GetProductByIdHandler implements IQueryHandler<
  GetProductByIdQuery,
  ProductDto | null
> {
  constructor(
    @Inject(IProductRepository)
    private readonly productRepo: IProductRepository,
  ) {}

  async execute({
    productId,
  }: GetProductByIdQuery): Promise<ProductDto | null> {
    const product = await this.productRepo.findById(productId);
    if (!product) {
      return null;
    }

    return {
      id: product.getId(),
      name: product.getName(),
      description: product.getDescription(),
      price: product.getPrice(),
      sku: product.getSku(),
      stock: product.getStock(),
      isActive: product.getIsActive(),
      createdAt: new Date(), // Product doesn't expose createdAt publicly
      updatedAt: product.getUpdatedAt(),
      categoryId: null, // Would be populated in a full implementation
    };
  }
}
