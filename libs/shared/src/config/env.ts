export function getEnvValue(key: string, fallback: string): string {
  return process.env[key] !== undefined
    ? (process.env[key] as string)
    : fallback;
}

export function getEnvNum(key: string, fallback: number): number {
  const val = process.env[key];
  return val !== undefined ? Number(val) : fallback;
}

export function getEnvBool(key: string, fallback: boolean): boolean {
  const val = process.env[key];
  return val !== undefined ? val === 'true' : fallback;
}

export function getEnvArray(key: string, fallback: string[]): string[] {
  const val = process.env[key];
  return val ? val.split(',') : fallback;
}

export const PROJECT_ROOT = getEnvValue(
  'PROJECT_ROOT',
  '/home/anarky/projects/ecommerce',
);

export const NODE_ENV = getEnvValue('NODE_ENV', 'development');
export const isProduction = () => NODE_ENV === 'production';
export const isDevelopment = () => NODE_ENV === 'development';
export const isTest = () => NODE_ENV === 'test';
