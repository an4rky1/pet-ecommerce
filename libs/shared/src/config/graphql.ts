import { getEnvValue } from './env.js';
import { PORT } from './ports.js';
import { NODE_ENV } from './env.js';

export const GRAPHQL_PATH = getEnvValue('GRAPHQL_PATH', '/graphql');

export const SUBGRAPH = {
  AUTH_URL: `http://localhost:${PORT.AUTH}${GRAPHQL_PATH}`,
  USER_URL: `http://localhost:${PORT.USER}${GRAPHQL_PATH}`,
  PRODUCT_URL: `http://localhost:${PORT.PRODUCT}${GRAPHQL_PATH}`,
  CATEGORY_URL: `http://localhost:${PORT.CATEGORY}${GRAPHQL_PATH}`,
  NOTIFICATION_URL: `http://localhost:${PORT.NOTIFICATION}${GRAPHQL_PATH}`,

  AUTH_NAME: 'auth',
  USER_NAME: 'user',
  PRODUCT_NAME: 'product',
  CATEGORY_NAME: 'category',
  NOTIFICATION_NAME: 'notification',
} as const;

export const APOLLO_KEY = getEnvValue('APOLLO_KEY', '');
export const APOLLO_GRAPH_REF = getEnvValue('APOLLO_GRAPH_REF', '');
