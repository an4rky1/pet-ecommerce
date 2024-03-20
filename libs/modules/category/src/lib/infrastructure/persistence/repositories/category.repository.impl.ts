import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICategoryRepository } from '../../../domain/ports/category-repository.port';
import { Category } from '../../../domain/aggregates/category.aggregate';
import { CategoryEntity } from '../entities/category.entity';
import { CategoryMapper } from '../mappers/category.mapper';

@Injectable()
export class TypeOrmCategoryRepository implements ICategoryRepository {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepo: Repository<CategoryEntity>,
    private readonly mapper: CategoryMapper,
  ) {}

  async findById(id: string): Promise<Category | null> {
    const categoryEntity = await this.categoryRepo.findOne({ where: { id } });
    if (!categoryEntity) return null;

    return this.mapper.toDomain(categoryEntity);
  }

  async findByName(name: string): Promise<Category | null> {
    const categoryEntity = await this.categoryRepo.findOne({ where: { name } });
    if (!categoryEntity) return null;

    return this.mapper.toDomain(categoryEntity);
  }

  async findAll(): Promise<Category[]> {
    const categoryEntities = await this.categoryRepo.find();
    return categoryEntities.map((entity) => this.mapper.toDomain(entity));
  }

  async save(category: Category): Promise<void> {
    const entity = this.mapper.toEntity(category);
    await this.categoryRepo.save(entity);
  }

  async delete(id: string): Promise<void> {
    await this.categoryRepo.delete(id);
  }
}
