export type ServiceName =
  | 'api-gateway'
  | 'auth-service'
  | 'user-service'
  | 'product-service'
  | 'category-service'
  | 'cart-service'
  | 'notification-service'
  | 'payment-service'
  | 'order-service';

export type Environment = 'development' | 'staging' | 'production';

export interface ServiceConfig {
  name: ServiceName;
  port: number;
  host: string;
}

export interface GrpcServiceConfig {
  url: string;
  protoPath: string;
  package: string;
}

export interface KafkaTopicConfig {
  topic: string;
  partitions?: number;
  replicationFactor?: number;
}

export interface RedisConfig {
  url: string;
  ttl: number;
}

// Pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface SortParams {
  field: string;
  order: 'ASC' | 'DESC';
}

export interface PaginationQuery extends PaginationParams {
  sort?: string;
  order?: 'ASC' | 'DESC';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Result/Either pattern for service responses
export type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E; code?: string };

export type AsyncResult<T, E = string> = Promise<Result<T, E>>;

// Helper functions
export function success<T>(data: T): Result<T, never> {
  return { success: true, data };
}

export function failure<E = string>(error: E, code?: string): Result<never, E> {
  return { success: false, error, code };
}
