import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const gatewayEnvSchema = baseEnvSchema.extend({
  GATEWAY_PORT: z.coerce.number().default(3000),
  GATEWAY_GRAPHQL_PATH: z.string().default('/graphql'),
  GATEWAY_REST_PATH: z.string().default('/api'),
  GRPC_AUTH_URL: z.string().default('localhost:50051'),
  GRPC_USER_URL: z.string().default('localhost:50052'),
  GRPC_PROTO_PATH: z.string().default('./libs/contracts/proto'),
  AUTH_SERVICE_URL: z.string().default('http://localhost:3001'),
  USER_SERVICE_URL: z.string().default('http://localhost:3002'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('api-gateway'),
  KAFKA_GROUP_ID: z.string().default('api-gateway-group'),
  APOLLO_GRAPH_NAME: z.string().default('org-graph'),
  APOLLO_SUBGRAPH_URL_AUTH: z.string().default('http://localhost:3001/graphql'),
  APOLLO_SUBGRAPH_URL_USER: z.string().default('http://localhost:3002/graphql'),
});

export type GatewayEnvConfig = z.infer<typeof gatewayEnvSchema>;
