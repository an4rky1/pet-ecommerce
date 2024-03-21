import { getEnvValue } from './env.js';

export const DB_TYPE = getEnvValue('DB_TYPE', 'typeorm');

export const getDatabaseUrl = (
  service: 'AUTH' | 'USER' | 'PRODUCT' | 'CATEGORY' | 'NOTIFICATION',
): string => {
  const key = `${service}_DB_URL`;
  const envUrl = process.env[key];
  if (envUrl) return envUrl;

  const defaultUrls = {
    AUTH: 'postgres://postgres:postgres@localhost:5433/auth_db',
    USER: 'postgres://postgres:postgres@localhost:5434/user_db',
    PRODUCT: 'postgres://postgres:postgres@localhost:5436/product_db',
    CATEGORY: 'postgres://postgres:postgres@localhost:5437/category_db',
    NOTIFICATION: 'postgres://postgres:postgres@localhost:5435/notification_db',
  };
  return defaultUrls[service];
};
