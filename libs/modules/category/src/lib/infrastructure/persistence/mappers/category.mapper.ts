import { Injectable } from '@nestjs/common';
import { Category } from '../../../domain/aggregates/category.aggregate';
import { CategoryEntity } from '../entities/category.entity';

@Injectable()
export class CategoryMapper {
  toDomain(categoryEntity: CategoryEntity): Category {
    const domainCategory = Category.create(
      categoryEntity.name,
      categoryEntity.description,
    );
    return domainCategory;
  }

  toEntity(domain: Category): CategoryEntity {
    const entity = new CategoryEntity();
    entity.id = domain.getId();
    entity.name = domain.getName();
    entity.description = domain.getDescription() ?? '';
    entity.isActive = domain.getIsActive();
    return entity;
  }
}
