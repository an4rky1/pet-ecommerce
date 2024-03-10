import { Injectable } from '@nestjs/common';
import { Product } from '../../../domain/aggregates/product.aggregate';
import { ProductId } from '../../../domain/value-objects/product-id.vo';
import type { ProductEntity } from '../entities/product.entity';

@Injectable()
export class ProductMapper {
  toDomain(productEntity: ProductEntity): Product {
    // For now, we'll create a basic product without loading category details
    // In a full implementation, we would load the category entity and map it
    const domainProduct = new Product(
      new ProductId(productEntity.id),
      productEntity.name,
      productEntity.description,
      productEntity.price,
      productEntity.sku,
      productEntity.stock,
      null, // category - would be loaded in a real implementation
      productEntity.isActive,
      productEntity.createdAt,
      productEntity.updatedAt,
    );

    return domainProduct;
  }

  toEntity(domain: Product): ProductEntity {
    const entity = new ProductEntity();
    entity.id = domain.getId();
    entity.name = domain.getName();
    entity.description = domain.getDescription();
    entity.price = domain.getPrice();
    entity.sku = domain.getSku();
    entity.stock = domain.getStock();
    // entity.category = domain.getCategory(); // Would be set in a real implementation
    entity.isActive = domain.getIsActive();
    return entity;
  }
}