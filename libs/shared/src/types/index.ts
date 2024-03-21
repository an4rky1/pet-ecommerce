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
