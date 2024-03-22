// Error codes
export const ERROR_CODES = {
  // General
  UNKNOWN: 'UNKNOWN',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  CONFLICT: 'CONFLICT',

  // Auth
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',

  // User
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',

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

// Error messages
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  UNKNOWN: 'An unknown error occurred',
  INTERNAL_SERVER_ERROR: 'Internal server error',
  VALIDATION_ERROR: 'Validation failed',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Unauthorized',
  FORBIDDEN: 'Forbidden',
  CONFLICT: 'Resource conflict',

  INVALID_CREDENTIALS: 'Invalid email or password',
  TOKEN_EXPIRED: 'Token has expired',
  TOKEN_INVALID: 'Invalid token',

  USER_NOT_FOUND: 'User not found',
  EMAIL_ALREADY_EXISTS: 'Email already exists',

  GRPC_SERVICE_UNAVAILABLE: 'Service temporarily unavailable',
  GRPC_TIMEOUT: 'Request timeout',

  DATABASE_ERROR: 'Database error',
  DUPLICATE_ENTRY: 'Duplicate entry',

  KAFKA_PUBLISH_FAILED: 'Failed to publish event',
};
