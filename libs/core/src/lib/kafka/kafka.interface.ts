import { z } from 'zod';

export const kafkaSchema = z.object({
  KAFKA_BROKERS: z.string(),
  KAFKA_CLIENT_ID: z.string().default('org-saas'),
  KAFKA_GROUP_ID: z.string().default('org-saas-group'),
});

export type KafkaConfig = z.infer<typeof kafkaSchema>;

export interface KafkaModuleOptions {
  brokers: readonly string[];
  clientId: string;
  producer?: {
    allowAutoTopicCreation?: boolean;
    transactional?: boolean;
    transactionalId?: string;
  };
  consumer?: {
    groupId: string;
    fromBeginning?: boolean;
    sessionTimeout?: number;
    heartbeatInterval?: number;
    maxRetries?: number;
    retryBackoffMs?: number;
  };
  dlq?: {
    enabled?: boolean;
    maxRetries?: number;
    retryDelays?: number[];
  };
  tracing?: {
    enabled?: boolean;
  };
}

export interface KafkaMessageHeaders {
  correlationId?: string;
  causationId?: string;
  eventType?: string;
  timestamp?: string;
  [key: string]: string | Buffer | undefined;
}

export interface KafkaMessageEnvelope<T = Record<string, unknown>> {
  payload: T;
  metadata: {
    correlationId: string;
    causationId?: string;
    eventType: string;
    timestamp: string;
    source: string;
  };
}

export const KAFKA_MODULE_OPTIONS = Symbol('KAFKA_MODULE_OPTIONS');
