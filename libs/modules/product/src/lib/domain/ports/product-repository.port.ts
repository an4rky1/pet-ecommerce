import type { Product } from '../aggregates';

export const IProductRepository = Symbol('IProductRepository');

export interface IProductRepository {
  findById(id: string): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  findAll(): Promise<Product[]>;
  findByCategoryId(categoryId: string): Promise<Product[]>;
  save(product: Product): Promise<void>;
  updateStock(id: string, quantity: number): Promise<void>;
  delete(id: string): Promise<void>;
}