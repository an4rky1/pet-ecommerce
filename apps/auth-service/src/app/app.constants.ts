export const DB_TYPE = (process.env.DB_TYPE as 'typeorm' | 'drizzle') ?? 'typeorm';
export const AUTH_DB_URL = process.env.AUTH_DB_URL ?? 'postgresql://postgres:postgres@localhost:5432/auth_db';
export const AUTH_DB_POOL_SIZE = Number(process.env.AUTH_DB_POOL_SIZE) || 10;

export const JWT_SECRET = process.env.AUTH_JWT_SECRET ?? 'change-me';
export const JWT_EXPIRES_IN = process.env.AUTH_JWT_EXPIRES_IN ?? '15m';
export const JWT_REFRESH_EXPIRES_IN = process.env.AUTH_REFRESH_TOKEN_EXPIRES_IN ?? '7d';

export const GRPC_URL = process.env.GRPC_URL ?? 'localhost:50051';
export const GRPC_PROTO_PATH = process.env.GRPC_PROTO_PATH ?? 'libs/contracts/proto/auth.proto';

export const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';
export const REDIS_TTL = Number(process.env.REDIS_TTL) || 3600;
export const REDIS_KEY_PREFIX = 'auth:';

export const KAFKA_BROKERS = (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',');
export const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID ?? 'auth-service';
export const KAFKA_GROUP_ID = process.env.KAFKA_GROUP_ID ?? 'auth-service-group';

export const HEALTH_MEMORY_THRESHOLD_MB = 150;
