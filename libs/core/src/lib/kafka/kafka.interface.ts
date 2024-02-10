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
  groupId: string;
  producer?: {
    allowAutoTopicCreation?: boolean;
  };
  consumer?: {
    fromBeginning?: boolean;
  };
}

export const KAFKA_MODULE_OPTIONS = 'KAFKA_MODULE_OPTIONS';
