export const PORT = {
  GATEWAY: 3000,
  AUTH: 3001,
  USER: 3002,
  NOTIFICATION: 3003,
  GRPC_AUTH: 50051,
  GRPC_USER: 50052,
  GRPC_NOTIFICATION: 50053,
  KAFKA: 9092,
  REDIS: 6379,
  KAFKA_UI: 8080,
  WEB: 4200,
} as const;

export const SERVICE = {
  GATEWAY: 'api-gateway',
  AUTH: 'auth-service',
  USER: 'user-service',
} as const;

export function getEnvValue(key: string, fallback: string): string {
  const val = process.env[key];
  return val !== undefined ? val : fallback;
}

export const ENV = {
  DB_TYPE: 'typeorm' as const,
  AUTH_DB_URL: '',
  USER_DB_URL: '',
  JWT_SECRET: 'change-me',
  JWT_EXPIRES: '15m',
  REFRESH_EXPIRES: '7d',
  KAFKA_BROKERS: ['localhost:9092'],
  KAFKA_CLIENT_ID: 'org-saas',
  KAFKA_GROUP_ID: 'org-saas-group',
  REDIS_URL: 'redis://localhost:6379',
  REDIS_TTL: 3600,
  GRPC_PROTO_PATH:
    process.env.GRPC_PROTO_PATH ||
    '/home/anarky/projects/saas/libs/contracts/proto',
  GRAPHQL_PATH: '/graphql',
  REST_PATH: 'api',
  APOLLO_KEY: '',
} as const;

export const APP = {
  NAME: 'org-saas',
  VERSION: '1.0.0',
  GRAPH_NAME: 'api-saas',
  CORS_ORIGIN: `http://localhost:${PORT.WEB}`,
  API_URL: `http://localhost:${PORT.GATEWAY}/${ENV.REST_PATH}`,
} as const;

export const GRPC = {
  AUTH_PACKAGE: 'auth',
  AUTH_PROTO: `${ENV.GRPC_PROTO_PATH}/auth.proto`,
  AUTH_URL: `localhost:${PORT.GRPC_AUTH}`,
  USER_PACKAGE: 'user',
  USER_PROTO: `${ENV.GRPC_PROTO_PATH}/user.proto`,
  USER_URL: `localhost:${PORT.GRPC_USER}`,
} as const;

export const SUBGRAPH = {
  AUTH_URL: `http://localhost:${PORT.AUTH}${ENV.GRAPHQL_PATH}`,
  USER_URL: `http://localhost:${PORT.USER}${ENV.GRAPHQL_PATH}`,
  AUTH_NAME: 'auth',
  USER_NAME: 'user',
} as const;

export function getEnv(
  key: keyof typeof ENV,
): string | string[] | readonly string[] {
  const val = process.env[key];
  if (val === undefined)
    return ENV[key] as string | string[] | readonly string[];
  if (key === 'KAFKA_BROKERS') return val;
  return val;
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
