import { getEnvValue } from './env.js';

export const SERVICE = {
  GATEWAY: 'api-gateway',
  AUTH: 'auth-service',
  USER: 'user-service',
  PRODUCT: 'product-service',
  CATEGORY: 'category-service',
  CART: 'cart-service',
  NOTIFICATION: 'notification-service',
} as const;

export const VERSION = {
  MAJOR: 1,
  MINOR: 0,
  PATCH: 0,
  FULL: '1.0.0',
  FULL_V1: 'v1',
} as const;

export const API_VERSION = {
  CURRENT: 'v1',
  V1: 'v1',
  V2: 'v2',
} as const;

export const APP = {
  NAME: getEnvValue('APP_NAME', 'org-saas'),
  VERSION: VERSION.FULL,
  VERSION_V1: VERSION.FULL_V1,
  GRAPH_NAME: getEnvValue('APP_GRAPH_NAME', 'api-saas'),
  API_URL: `http://localhost:${process.env['PORT_GATEWAY'] || 3000}/api`,
  CORS_ORIGIN: getEnvValue('CORS_ORIGIN', 'http://localhost:4200'),
} as const;
