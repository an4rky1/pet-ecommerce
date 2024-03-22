export * from './kafka.js';
export * from './errors.js';

export const SERVICE_NAMES = {
  API_GATEWAY: 'api-gateway',
  AUTH_SERVICE: 'auth-service',
  USER_SERVICE: 'user-service',
  PRODUCT_SERVICE: 'product-service',
  CATEGORY_SERVICE: 'category-service',
  CART_SERVICE: 'cart-service',
  NOTIFICATION_SERVICE: 'notification-service',
} as const;

export const DEFAULT_PORTS = {
  GATEWAY: 3000,
  AUTH: 3001,
  USER: 3002,
  PRODUCT: 3003,
  CATEGORY: 3004,
  CART: 3006,
  NOTIFICATION: 3005,
  GRPC_AUTH: 50051,
  GRPC_USER: 50052,
  GRPC_PRODUCT: 50053,
  GRPC_CATEGORY: 50054,
  GRPC_CART: 50056,
  GRPC_NOTIFICATION: 50055,
} as const;

export const REDIS_KEYS = {
  SESSION: (userId: string) => `session:${userId}`,
  RATE_LIMIT: (key: string) => `rate-limit:${key}`,
  CACHE: (key: string) => `cache:${key}`,
} as const;

export const DEFAULT_TIMEOUT = 30000;
export const DEFAULT_RETRY_ATTEMPTS = 3;
export const DEFAULT_RETRY_DELAY = 1000;

// Pagination defaults
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;
export const DEFAULT_SORT_ORDER = 'DESC' as const;
