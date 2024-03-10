import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetCategoryByIdQuery } from '../queries/category.queries';
import { ICategoryRepository } from '../../domain/ports';

export interface CategoryDto {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

@QueryHandler(GetCategoryByIdQuery)
export class GetCategoryByIdHandler implements IQueryHandler<GetCategoryByIdQuery, CategoryDto | null> {
  constructor(@Inject(ICategoryRepository) private readonly categoryRepo: ICategoryRepository) {}

  async execute({ categoryId }: GetCategoryByIdQuery): Promise<CategoryDto | null> {
    const category = await this.categoryRepo.findById(categoryId);
    if (!category) {
      return null;
    }

    return {
      id: category.getId(),
      name: category.getName(),
      description: category.getDescription(),
      isActive: category.getIsActive(),
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}