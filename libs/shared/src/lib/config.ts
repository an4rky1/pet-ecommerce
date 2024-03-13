export function getEnvValue(key: string, fallback: string): string {
  return process.env[key] !== undefined ? process.env[key]! : fallback;
}

export function getEnvNum(key: string, fallback: number): number {
  const val = process.env[key];
  return val !== undefined ? Number(val) : fallback;
}

export function getEnvBool(key: string, fallback: boolean): boolean {
  const val = process.env[key];
  return val !== undefined ? val === 'true' : fallback;
}

export function getEnvArray(key: string, fallback: string[]): string[] {
  const val = process.env[key];
  return val ? val.split(',') : fallback;
}

export const VERSION = {
  MAJOR: 1,
  MINOR: 0,
  PATCH: 0,
  FULL: '1.0.0',
  FULL_V1: 'v1',
} as const;

export const API_VERSION = {
  CURRENT: 'v1',
  V1: 'v1',
  V2: 'v2',
} as const;

export const PORT = {
  GATEWAY: getEnvNum('PORT_GATEWAY', 3000),
  AUTH: getEnvNum('PORT_AUTH', 3001),
  USER: getEnvNum('PORT_USER', 3002),
  PRODUCT: getEnvNum('PORT_PRODUCT', 3003),
  CATEGORY: getEnvNum('PORT_CATEGORY', 3004),
  CART: getEnvNum('PORT_CART', 3006),
  NOTIFICATION: getEnvNum('PORT_NOTIFICATION', 3005),
  GRPC_AUTH: getEnvNum('PORT_GRPC_AUTH', 50051),
  GRPC_USER: getEnvNum('PORT_GRPC_USER', 50052),
  GRPC_PRODUCT: getEnvNum('PORT_GRPC_PRODUCT', 50053),
  GRPC_CATEGORY: getEnvNum('PORT_GRPC_CATEGORY', 50054),
  GRPC_CART: getEnvNum('PORT_GRPC_CART', 50056),
  GRPC_NOTIFICATION: getEnvNum('PORT_GRPC_NOTIFICATION', 50055),
  KAFKA: getEnvNum('PORT_KAFKA', 9092),
  REDIS: getEnvNum('PORT_REDIS', 6379),
  KAFKA_UI: getEnvNum('PORT_KAFKA_UI', 8080),
  WEB: getEnvNum('PORT_WEB', 4200),
} as const;

export const SERVICE = {
  GATEWAY: 'api-gateway',
  AUTH: 'auth-service',
  USER: 'user-service',
  PRODUCT: 'product-service',
  CATEGORY: 'category-service',
  CART: 'cart-service',
  NOTIFICATION: 'notification-service',
} as const;

export const DEFAULT_TIMEOUT = 30000;
export const DEFAULT_RETRY_ATTEMPTS = 3;
export const DEFAULT_RETRY_DELAY = 1000;

export const ENV = {
  NODE_ENV: getEnvValue('NODE_ENV', 'development'),

  DB_TYPE: getEnvValue('DB_TYPE', 'typeorm'),
  AUTH_DB_URL: getEnvValue('AUTH_DB_URL', ''),
  USER_DB_URL: getEnvValue('USER_DB_URL', ''),
  NOTIFICATION_DB_URL: getEnvValue('NOTIFICATION_DB_URL', ''),

  JWT_SECRET: getEnvValue('JWT_SECRET', 'change-me-in-production'),
  JWT_EXPIRES: getEnvValue('JWT_EXPIRES', '15m'),
  JWT_ALGORITHM: getEnvValue('JWT_ALGORITHM', 'HS256'),
  REFRESH_EXPIRES: getEnvValue('REFRESH_EXPIRES', '7d'),

  KAFKA_BROKERS: getEnvArray('KAFKA_BROKERS', ['localhost:9092']),
  KAFKA_CLIENT_ID: getEnvValue('KAFKA_CLIENT_ID', 'org-saas'),
  KAFKA_GROUP_ID: getEnvValue('KAFKA_GROUP_ID', 'org-saas-group'),
  KAFKA_CONSUMER_SESSION_TIMEOUT: getEnvNum(
    'KAFKA_CONSUMER_SESSION_TIMEOUT',
    30000,
  ),
  KAFKA_CONSUMER_HEARTBEAT_INTERVAL: getEnvNum(
    'KAFKA_CONSUMER_HEARTBEAT_INTERVAL',
    3000,
  ),
  KAFKA_RETRY_ATTEMPTS: getEnvNum(
    'KAFKA_RETRY_ATTEMPTS',
    DEFAULT_RETRY_ATTEMPTS,
  ),

  REDIS_URL: getEnvValue('REDIS_URL', 'redis://localhost:6379'),
  REDIS_TTL: getEnvNum('REDIS_TTL', 3600),
  REDIS_KEY_PREFIX: getEnvValue('REDIS_KEY_PREFIX', 'saas:'),

  GRPC_PROTO_PATH: getEnvValue('GRPC_PROTO_PATH', ''),
  GRAPHQL_PATH: getEnvValue('GRAPHQL_PATH', '/graphql'),
  REST_PATH: getEnvValue('REST_PATH', 'api'),

  CORS_ORIGIN: getEnvValue('CORS_ORIGIN', 'http://localhost:4200'),
  CORS_CREDENTIALS: getEnvBool('CORS_CREDENTIALS', true),

  APOLLO_KEY: getEnvValue('APOLLO_KEY', ''),
  APOLLO_GRAPH_REF: getEnvValue('APOLLO_GRAPH_REF', ''),

  SENDGRID_API_KEY: getEnvValue('SENDGRID_API_KEY', ''),
  SENDGRID_FROM_EMAIL: getEnvValue(
    'SENDGRID_FROM_EMAIL',
    'noreply@example.com',
  ),
  SENDGRID_FROM_NAME: getEnvValue('SENDGRID_FROM_NAME', 'SaaS App'),

  TWILIO_ACCOUNT_SID: getEnvValue('TWILIO_ACCOUNT_SID', ''),
  TWILIO_AUTH_TOKEN: getEnvValue('TWILIO_AUTH_TOKEN', ''),
  TWILIO_FROM_NUMBER: getEnvValue('TWILIO_FROM_NUMBER', ''),

  PROJECT_ROOT: getEnvValue('PROJECT_ROOT', '/home/anarky/projects/saas'),
  LOG_LEVEL: getEnvValue('LOG_LEVEL', 'log'),

  HEALTH_CHECK_INTERVAL: getEnvNum('HEALTH_CHECK_INTERVAL', 30000),
  HEALTH_DISK_THRESHOLD: getEnvNum('HEALTH_DISK_THRESHOLD', 90),
  HEALTH_MEMORY_THRESHOLD: getEnvNum('HEALTH_MEMORY_THRESHOLD', 150),
} as const;

export const APP = {
  NAME: getEnvValue('APP_NAME', 'org-saas'),
  VERSION: VERSION.FULL,
  VERSION_V1: VERSION.FULL_V1,
  GRAPH_NAME: getEnvValue('APP_GRAPH_NAME', 'api-saas'),
  API_URL: `http://localhost:${PORT.GATEWAY}/${ENV.REST_PATH}`,
  CORS_ORIGIN: ENV.CORS_ORIGIN,
} as const;

export const PUBLIC_URLS = {
  WEB: getEnvValue('PUBLIC_WEB_URL', `http://localhost:${PORT.WEB}`),
  AUTH: getEnvValue('PUBLIC_AUTH_URL', `http://localhost:${PORT.AUTH}`),
  USER: getEnvValue('PUBLIC_USER_URL', `http://localhost:${PORT.USER}`),
  NOTIFICATION: getEnvValue(
    'PUBLIC_NOTIFICATION_URL',
    `http://localhost:${PORT.NOTIFICATION}`,
  ),
} as const;

export const GRPC = {
  AUTH_PACKAGE: 'auth',
  AUTH_PROTO: ENV.GRPC_PROTO_PATH
    ? `${ENV.GRPC_PROTO_PATH}/auth.proto`
    : `${ENV.PROJECT_ROOT}/libs/contracts/proto/auth.proto`,
  AUTH_URL: `localhost:${PORT.GRPC_AUTH}`,
  USER_PACKAGE: 'user',
  USER_PROTO: ENV.GRPC_PROTO_PATH
    ? `${ENV.GRPC_PROTO_PATH}/user.proto`
    : `${ENV.PROJECT_ROOT}/libs/contracts/proto/user.proto`,
  USER_URL: `localhost:${PORT.GRPC_USER}`,
  PRODUCT_PACKAGE: 'product',
  PRODUCT_PROTO: ENV.GRPC_PROTO_PATH
    ? `${ENV.GRPC_PROTO_PATH}/product.proto`
    : `${ENV.PROJECT_ROOT}/libs/contracts/proto/product.proto`,
  PRODUCT_URL: `localhost:${PORT.GRPC_PRODUCT}`,
  CATEGORY_PACKAGE: 'category',
  CATEGORY_PROTO: ENV.GRPC_PROTO_PATH
    ? `${ENV.GRPC_PROTO_PATH}/category.proto`
    : `${ENV.PROJECT_ROOT}/libs/contracts/proto/category.proto`,
  CATEGORY_URL: `localhost:${PORT.GRPC_CATEGORY}`,
  NOTIFICATION_PACKAGE: 'notification',
  NOTIFICATION_PROTO: ENV.GRPC_PROTO_PATH
    ? `${ENV.GRPC_PROTO_PATH}/notification.proto`
    : `${ENV.PROJECT_ROOT}/libs/contracts/proto/notification.proto`,
  NOTIFICATION_URL: `localhost:${PORT.GRPC_NOTIFICATION}`,
} as const;

export const SUBGRAPH = {
  AUTH_URL: `http://localhost:${PORT.AUTH}${ENV.GRAPHQL_PATH}`,
  USER_URL: `http://localhost:${PORT.USER}${ENV.GRAPHQL_PATH}`,
  PRODUCT_URL: `http://localhost:${PORT.PRODUCT}${ENV.GRAPHQL_PATH}`,
  CATEGORY_URL: `http://localhost:${PORT.CATEGORY}${ENV.GRAPHQL_PATH}`,
  NOTIFICATION_URL: `http://localhost:${PORT.NOTIFICATION}${ENV.GRAPHQL_PATH}`,
  AUTH_NAME: 'auth',
  USER_NAME: 'user',
  PRODUCT_NAME: 'product',
  CATEGORY_NAME: 'category',
  NOTIFICATION_NAME: 'notification',
} as const;

export const getServiceConfig = (serviceName: keyof typeof SERVICE) => ({
  name: SERVICE[serviceName],
  port: PORT[`${serviceName.toUpperCase()}_` as keyof typeof PORT] as number,
  grpcPort: PORT[
    `GRPC_${serviceName.toUpperCase()}` as keyof typeof PORT
  ] as number,
});

export const getDatabaseUrl = (
  service: 'AUTH' | 'USER' | 'PRODUCT' | 'CATEGORY' | 'NOTIFICATION',
): string => {
  const key = `${service}_DB_URL` as keyof typeof ENV;
  const defaultUrls = {
    AUTH: 'postgres://postgres:postgres@localhost:5433/auth_db',
    USER: 'postgres://postgres:postgres@localhost:5434/user_db',
    PRODUCT: 'postgres://postgres:postgres@localhost:5436/product_db',
    CATEGORY: 'postgres://postgres:postgres@localhost:5437/category_db',
    NOTIFICATION: 'postgres://postgres:postgres@localhost:5435/notification_db',
  };
  return (ENV[key] as string) || defaultUrls[service];
};

export const getRedisConfig = (prefix?: string) => ({
  url: ENV.REDIS_URL,
  ttl: ENV.REDIS_TTL,
  keyPrefix: prefix || ENV.REDIS_KEY_PREFIX,
});

export const getKafkaConfig = (clientId: string, groupId: string) => ({
  brokers: ENV.KAFKA_BROKERS,
  clientId,
  consumer: {
    groupId,
    sessionTimeout: ENV.KAFKA_CONSUMER_SESSION_TIMEOUT,
    heartbeatInterval: ENV.KAFKA_CONSUMER_HEARTBEAT_INTERVAL,
  },
  retry: {
    initialRetryTime: DEFAULT_RETRY_DELAY,
    retries: ENV.KAFKA_RETRY_ATTEMPTS,
  },
});

export const isProduction = () => ENV.NODE_ENV === 'production';
export const isDevelopment = () => ENV.NODE_ENV === 'development';
export const isTest = () => ENV.NODE_ENV === 'test';
