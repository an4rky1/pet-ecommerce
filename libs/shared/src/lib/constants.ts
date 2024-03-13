export const SERVICE_NAMES = {
  API_GATEWAY: 'api-gateway',
  AUTH_SERVICE: 'auth-service',
  USER_SERVICE: 'user-service',
  PRODUCT_SERVICE: 'product-service',
  CATEGORY_SERVICE: 'category-service',
  CART_SERVICE: 'cart-service',
} as const;

export const DEFAULT_PORTS = {
  GATEWAY: 3000,
  AUTH: 3001,
  USER: 3002,
  PRODUCT: 3003,
  CATEGORY: 3004,
  CART: 3006,
  GRPC_AUTH: 50051,
  GRPC_USER: 50052,
  GRPC_PRODUCT: 50053,
  GRPC_CATEGORY: 50054,
  GRPC_CART: 50056,
} as const;

export const REDIS_KEYS = {
  SESSION: (userId: string) => `session:${userId}`,
  RATE_LIMIT: (key: string) => `rate-limit:${key}`,
  CACHE: (key: string) => `cache:${key}`,
} as const;
