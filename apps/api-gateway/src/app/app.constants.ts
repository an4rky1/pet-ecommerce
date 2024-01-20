export const APOLLO_GRAPH_NAME = process.env.APOLLO_GRAPH_NAME ?? 'org-graph';
export const APOLLO_SUBGRAPH_URL_AUTH = process.env.APOLLO_SUBGRAPH_URL_AUTH ?? 'http://localhost:3001/graphql';
export const APOLLO_SUBGRAPH_URL_USER = process.env.APOLLO_SUBGRAPH_URL_USER ?? 'http://localhost:3002/graphql';

export const GRPC_AUTH_URL = process.env.GRPC_AUTH_URL ?? 'localhost:50051';
export const GRPC_USER_URL = process.env.GRPC_USER_URL ?? 'localhost:50052';
export const GRPC_PROTO_PATH = process.env.GRPC_PROTO_PATH ?? 'libs/contracts/proto';

export const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';
export const REDIS_TTL = Number(process.env.REDIS_TTL) || 3600;
export const REDIS_KEY_PREFIX = 'gateway:';

export const KAFKA_BROKERS = (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',');
export const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID ?? 'api-gateway';
export const KAFKA_GROUP_ID = process.env.KAFKA_GROUP_ID ?? 'api-gateway-group';

export const HTTP_TIMEOUT_MS = 5000;
export const HTTP_RETRIES = 3;

export const HEALTH_MEMORY_THRESHOLD_MB = 200;

export const AUTH_SERVICE_NAME = 'AUTH_SERVICE';
export const USER_SERVICE_NAME = 'USER_SERVICE';
