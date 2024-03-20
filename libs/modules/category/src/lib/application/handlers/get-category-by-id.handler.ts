import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetCategoryByIdQuery } from '../queries/get-category-by-id.query';
import { ICategoryRepository } from '../../domain/ports/category-repository.port';

export interface CategoryDto {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

@QueryHandler(GetCategoryByIdQuery)
export class GetCategoryByIdHandler implements IQueryHandler<
  GetCategoryByIdQuery,
  CategoryDto | null
> {
  constructor(
    @Inject(ICategoryRepository)
    private readonly categoryRepo: ICategoryRepository,
  ) {}

  async execute({
    categoryId,
  }: GetCategoryByIdQuery): Promise<CategoryDto | null> {
    const category = await this.categoryRepo.findById(categoryId);
    if (!category) {
      return null;
    }

    return {
      id: category.getId(),
      name: category.getName(),
      description: category.getDescription(),
      isActive: category.getIsActive(),
      createdAt: new Date(), // Category doesn't expose createdAt publicly
      updatedAt: category.getUpdatedAt(),
    };
  }
}
