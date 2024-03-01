import { z } from 'zod';

export const baseEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

export type BaseEnvConfig = z.infer<typeof baseEnvSchema>;

export interface ConfigModuleOptions {
  envFilePath?: string;
  schema?: z.ZodType;
  isGlobal?: boolean;
}

export const CONFIG_MODULE_OPTIONS = Symbol('CONFIG_MODULE_OPTIONS');

export const CONFIG_SERVICE = Symbol('CONFIG_SERVICE');
