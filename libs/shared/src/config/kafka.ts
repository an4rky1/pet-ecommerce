import { getEnvValue, getEnvArray, getEnvNum } from './env.js';
import {
  DEFAULT_RETRY_ATTEMPTS,
  DEFAULT_RETRY_DELAY,
} from '../constants/index.js';

export const KAFKA_BROKERS = getEnvArray('KAFKA_BROKERS', ['localhost:9092']);
export const KAFKA_CLIENT_ID = getEnvValue('KAFKA_CLIENT_ID', 'org-saas');
export const KAFKA_GROUP_ID = getEnvValue('KAFKA_GROUP_ID', 'org-saas-group');
export const KAFKA_CONSUMER_SESSION_TIMEOUT = getEnvNum(
  'KAFKA_CONSUMER_SESSION_TIMEOUT',
  30000,
);
export const KAFKA_CONSUMER_HEARTBEAT_INTERVAL = getEnvNum(
  'KAFKA_CONSUMER_HEARTBEAT_INTERVAL',
  3000,
);
export const KAFKA_RETRY_ATTEMPTS = getEnvNum(
  'KAFKA_RETRY_ATTEMPTS',
  DEFAULT_RETRY_ATTEMPTS,
);

export const getKafkaConfig = (clientId: string, groupId: string) => ({
  brokers: KAFKA_BROKERS,
  clientId,
  consumer: {
    groupId,
    sessionTimeout: KAFKA_CONSUMER_SESSION_TIMEOUT,
    heartbeatInterval: KAFKA_CONSUMER_HEARTBEAT_INTERVAL,
  },
  retry: {
    initialRetryTime: DEFAULT_RETRY_DELAY,
    retries: KAFKA_RETRY_ATTEMPTS,
  },
});
