import { z } from 'zod';

export const httpSchema = z.object({
  HTTP_TIMEOUT: z.coerce.number().default(5000),
  HTTP_RETRIES: z.coerce.number().default(3),
});

export type HttpConfig = z.infer<typeof httpSchema>;

export interface HttpModuleOptions {
  timeout?: number;
  retries?: number;
  baseURL?: string;
  headers?: Record<string, string>;
}

export const HTTP_MODULE_OPTIONS = Symbol('HTTP_MODULE_OPTIONS');
