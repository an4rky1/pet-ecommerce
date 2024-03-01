export interface HealthModuleOptions {
  enableDisk?: boolean;
  enableMemory?: boolean;
  memoryThresholdMB?: number;
  enableDb?: boolean;
  dbConnection?: string;
  enableRedis?: boolean;
  redisUrl?: string;
  enableKafka?: boolean;
  kafkaBrokers?: string[];
}

export const HEALTH_MODULE_OPTIONS = Symbol('HEALTH_MODULE_OPTIONS');
