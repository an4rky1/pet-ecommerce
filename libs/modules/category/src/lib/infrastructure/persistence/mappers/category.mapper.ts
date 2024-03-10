import { Injectable } from '@nestjs/common';
import { Category } from '../../../domain/aggregates/category.aggregate';
import { CategoryId } from '../../../domain/value-objects/category-id.vo';
import type { CategoryEntity } from '../entities/category.entity';

@Injectable()
export class CategoryMapper {
  toDomain(categoryEntity: CategoryEntity): Category {
    const domainCategory = new Category(
      new CategoryId(categoryEntity.id),
      categoryEntity.name,
      categoryEntity.description,
      categoryEntity.isActive,
      categoryEntity.createdAt,
      categoryEntity.updatedAt,
    );

    return domainCategory;
  }

  toEntity(domain: Category): CategoryEntity {
    const entity = new CategoryEntity();
    entity.id = domain.getId();
    entity.name = domain.getName();
    entity.description = domain.getDescription();
    entity.isActive = domain.getIsActive();
    return entity;
  }
}