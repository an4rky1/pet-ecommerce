import { z } from 'zod';

export const databaseTypeSchema = z.enum(['typeorm', 'drizzle']);

export type DatabaseType = z.infer<typeof databaseTypeSchema>;

export interface DatabaseModuleOptions {
  type: DatabaseType;
  url: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  entities?: (string | any)[];
  synchronize?: boolean;
  logging?: boolean;
  poolSize?: number;
}

export interface Repository<T> {
  find(): Promise<T[]>;
  findOne(id: string): Promise<T | null>;
  findOneBy(where: Partial<T>): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
  count(where?: Partial<T>): Promise<number>;
}

export const DATABASE_MODULE_OPTIONS = Symbol('DATABASE_MODULE_OPTIONS');
export const DATABASE_DATA_SOURCE = 'DATABASE_DATA_SOURCE';
