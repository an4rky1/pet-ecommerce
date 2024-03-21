import { getEnvValue } from './env.js';

export const JWT_SECRET = getEnvValue('JWT_SECRET', 'change-me-in-production');
export const JWT_EXPIRES = getEnvValue('JWT_EXPIRES', '15m');
export const JWT_ALGORITHM = getEnvValue('JWT_ALGORITHM', 'HS256');
export const REFRESH_EXPIRES = getEnvValue('REFRESH_EXPIRES', '7d');

export const CORS_ORIGIN = getEnvValue('CORS_ORIGIN', 'http://localhost:4200');
export const CORS_CREDENTIALS =
  getEnvValue('CORS_CREDENTIALS', 'true') === 'true';

export const SENDGRID_API_KEY = getEnvValue('SENDGRID_API_KEY', '');
export const SENDGRID_FROM_EMAIL = getEnvValue(
  'SENDGRID_FROM_EMAIL',
  'noreply@example.com',
);
export const SENDGRID_FROM_NAME = getEnvValue('SENDGRID_FROM_NAME', 'SaaS App');

export const TWILIO_ACCOUNT_SID = getEnvValue('TWILIO_ACCOUNT_SID', '');
export const TWILIO_AUTH_TOKEN = getEnvValue('TWILIO_AUTH_TOKEN', '');
export const TWILIO_FROM_NUMBER = getEnvValue('TWILIO_FROM_NUMBER', '');

export const PUBLIC_URLS = {
  WEB: getEnvValue('PUBLIC_WEB_URL', `http://localhost:4200`),
  AUTH: getEnvValue(
    'PUBLIC_AUTH_URL',
    `http://localhost:${process.env['PORT_AUTH'] || 3001}`,
  ),
  USER: getEnvValue(
    'PUBLIC_USER_URL',
    `http://localhost:${process.env['PORT_USER'] || 3002}`,
  ),
  NOTIFICATION: getEnvValue(
    'PUBLIC_NOTIFICATION_URL',
    `http://localhost:${process.env['PORT_NOTIFICATION'] || 3005}`,
  ),
} as const;
