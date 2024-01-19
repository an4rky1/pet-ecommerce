export const DB_TYPE = (process.env.DB_TYPE as 'typeorm' | 'drizzle') ?? 'typeorm';
export const USER_DB_URL = process.env.USER_DB_URL ?? 'postgresql://postgres:postgres@localhost:5432/user_db';
export const USER_DB_POOL_SIZE = Number(process.env.USER_DB_POOL_SIZE) || 10;

export const GRPC_URL = process.env.GRPC_URL ?? 'localhost:50052';
export const GRPC_PROTO_PATH = process.env.GRPC_PROTO_PATH ?? 'libs/contracts/proto/user.proto';

export const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';
export const REDIS_TTL = Number(process.env.REDIS_TTL) || 3600;
export const REDIS_KEY_PREFIX = 'user:';

export const KAFKA_BROKERS = (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',');
export const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID ?? 'user-service';
export const KAFKA_GROUP_ID = process.env.KAFKA_GROUP_ID ?? 'user-service-group';

export const HEALTH_MEMORY_THRESHOLD_MB = 150;
