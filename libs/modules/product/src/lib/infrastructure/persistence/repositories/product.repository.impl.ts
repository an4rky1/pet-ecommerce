import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IProductRepository } from '../../../domain/ports/product-repository.port';
import { Product } from '../../../domain/aggregates/product.aggregate';
import { ProductEntity } from '../entities/product.entity';
import { ProductMapper } from '../mappers/product.mapper';

@Injectable()
export class TypeOrmProductRepository implements IProductRepository {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>,
    private readonly mapper: ProductMapper,
  ) {}

  async findById(id: string): Promise<Product | null> {
    const productEntity = await this.productRepo.findOne({ where: { id } });
    if (!productEntity) return null;

    return this.mapper.toDomain(productEntity);
  }

  async findBySku(sku: string): Promise<Product | null> {
    const productEntity = await this.productRepo.findOne({ where: { sku } });
    if (!productEntity) return null;

    return this.mapper.toDomain(productEntity);
  }

  async findAll(): Promise<Product[]> {
    const productEntities = await this.productRepo.find();
    return productEntities.map((entity) => this.mapper.toDomain(entity));
  }

  async findByCategoryId(categoryId: string): Promise<Product[]> {
    const productEntities = await this.productRepo.find({
      where: { categoryId },
    });
    return productEntities.map((entity) => this.mapper.toDomain(entity));
  }

  async save(product: Product): Promise<void> {
    const entity = this.mapper.toEntity(product);
    await this.productRepo.save(entity);
  }

  async updateStock(id: string, quantity: number): Promise<void> {
    await this.productRepo.update(id, { stock: quantity });
  }

  async delete(id: string): Promise<void> {
    await this.productRepo.delete(id);
  }
}
