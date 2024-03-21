import { Injectable } from '@nestjs/common';
import { Product } from '../../../domain/aggregates/product.aggregate';
import { ProductEntity } from '../entities/product.entity';

@Injectable()
export class ProductMapper {
  toDomain(productEntity: ProductEntity): Product {
    const domainProduct = Product.create(
      productEntity.name,
      productEntity.description,
      productEntity.price,
      productEntity.sku,
      productEntity.stock,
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
    entity.categoryId = null; // Would be set in a real implementation
    entity.isActive = domain.getIsActive();
    return entity;
  }
}
