import type { Product } from '../aggregates/product.aggregate';

export const IProductQuery = Symbol('IProductQuery');

export interface IProductQuery {
  findById(id: string): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  findAll(): Promise<Product[]>;
  findByCategoryId(categoryId: string): Promise<Product[]>;
}