// Error codes by domain
export const ERROR_CODES = {
  // General
  UNKNOWN: 'UNKNOWN',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  CONFLICT: 'CONFLICT',

  // Auth domain
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_TOKEN_MISSING: 'AUTH_TOKEN_MISSING',
  AUTH_PASSWORD_CHANGE_FAILED: 'AUTH_PASSWORD_CHANGE_FAILED',

  // User domain
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  USER_EMAIL_EXISTS: 'USER_EMAIL_EXISTS',
  USER_DEACTIVATED: 'USER_DEACTIVATED',
  USER_UPDATE_FAILED: 'USER_UPDATE_FAILED',

  // Product domain
  PRODUCT_NOT_FOUND: 'PRODUCT_NOT_FOUND',
  PRODUCT_OUT_OF_STOCK: 'PRODUCT_OUT_OF_STOCK',
  PRODUCT_INVALID_CATEGORY: 'PRODUCT_INVALID_CATEGORY',

  // Category domain
  CATEGORY_NOT_FOUND: 'CATEGORY_NOT_FOUND',
  CATEGORY_HAS_PRODUCTS: 'CATEGORY_HAS_PRODUCTS',

  // Cart domain
  CART_NOT_FOUND: 'CART_NOT_FOUND',
  CART_ITEM_NOT_FOUND: 'CART_ITEM_NOT_FOUND',
  CART_EMPTY: 'CART_EMPTY',

  // Order domain
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  ORDER_INVALID_STATUS: 'ORDER_INVALID_STATUS',

  // Payment domain
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  PAYMENT_DECLINED: 'PAYMENT_DECLINED',

  // gRPC
  GRPC_SERVICE_UNAVAILABLE: 'GRPC_SERVICE_UNAVAILABLE',
  GRPC_TIMEOUT: 'GRPC_TIMEOUT',

  // Database
  DATABASE_ERROR: 'DATABASE_ERROR',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',

  // Kafka
  KAFKA_PUBLISH_FAILED: 'KAFKA_PUBLISH_FAILED',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

// Error messages by domain
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  UNKNOWN: 'An unknown error occurred',
  INTERNAL_SERVER_ERROR: 'Internal server error',
  VALIDATION_ERROR: 'Validation failed',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Unauthorized',
  FORBIDDEN: 'Forbidden',
  CONFLICT: 'Resource conflict',

  // Auth
  AUTH_INVALID_CREDENTIALS: 'Invalid email or password',
  AUTH_TOKEN_EXPIRED: 'Token has expired',
  AUTH_TOKEN_INVALID: 'Invalid token',
  AUTH_TOKEN_MISSING: 'Token is missing',
  AUTH_PASSWORD_CHANGE_FAILED: 'Password change failed',

  // User
  USER_NOT_FOUND: 'User not found',
  USER_EMAIL_EXISTS: 'Email already exists',
  USER_DEACTIVATED: 'User account is deactivated',
  USER_UPDATE_FAILED: 'Failed to update user',

  // Product
  PRODUCT_NOT_FOUND: 'Product not found',
  PRODUCT_OUT_OF_STOCK: 'Product is out of stock',
  PRODUCT_INVALID_CATEGORY: 'Invalid product category',

  // Category
  CATEGORY_NOT_FOUND: 'Category not found',
  CATEGORY_HAS_PRODUCTS: 'Category has associated products',

  // Cart
  CART_NOT_FOUND: 'Cart not found',
  CART_ITEM_NOT_FOUND: 'Cart item not found',
  CART_EMPTY: 'Cart is empty',

  // Order
  ORDER_NOT_FOUND: 'Order not found',
  ORDER_INVALID_STATUS: 'Invalid order status',

  // Payment
  PAYMENT_FAILED: 'Payment failed',
  PAYMENT_DECLINED: 'Payment declined',

  // gRPC
  GRPC_SERVICE_UNAVAILABLE: 'Service temporarily unavailable',
  GRPC_TIMEOUT: 'Request timeout',

  // Database
  DATABASE_ERROR: 'Database error',
  DUPLICATE_ENTRY: 'Duplicate entry',

  // Kafka
  KAFKA_PUBLISH_FAILED: 'Failed to publish event',
};
