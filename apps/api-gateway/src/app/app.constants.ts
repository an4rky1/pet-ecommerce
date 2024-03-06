import {
  PORT,
  ENV,
  GRPC,
  SUBGRAPH,
  getRedisConfig,
  getKafkaConfig,
} from '@org/shared';

export const APOLLO_GRAPH_NAME = process.env.APOLLO_GRAPH_NAME ?? 'org-graph';
export const APOLLO_SUBGRAPH_URL_AUTH =
  process.env.APOLLO_SUBGRAPH_URL_AUTH ?? SUBGRAPH.AUTH_URL;
export const APOLLO_SUBGRAPH_URL_USER =
  process.env.APOLLO_SUBGRAPH_URL_USER ?? SUBGRAPH.USER_URL;

export const GRPC_AUTH_URL = process.env.GRPC_AUTH_URL ?? GRPC.AUTH_URL;
export const GRPC_USER_URL = process.env.GRPC_USER_URL ?? GRPC.USER_URL;
export const GRPC_PROTO_PATH = ENV.GRPC_PROTO_PATH;

export const REDIS_CONFIG = getRedisConfig('gateway:');

export const KAFKA_CONFIG = getKafkaConfig('api-gateway', 'api-gateway-group');

export const HTTP_TIMEOUT_MS = 5000;
export const HTTP_RETRIES = 3;

export const HEALTH_MEMORY_THRESHOLD_MB = ENV.HEALTH_MEMORY_THRESHOLD;

export const AUTH_SERVICE_NAME = 'AUTH_SERVICE';
export const USER_SERVICE_NAME = 'USER_SERVICE';
