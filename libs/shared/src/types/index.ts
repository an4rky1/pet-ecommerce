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
