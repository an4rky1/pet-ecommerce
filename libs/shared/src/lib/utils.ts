export function isDevelopment(env: string): boolean {
  return env === 'development';
}

export function isProduction(env: string): boolean {
  return env === 'production';
}

export function generateId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delayMs: number = 1000,
): Promise<T> {
  return fn().catch((err) => {
    if (maxAttempts <= 1) throw err;
    return sleep(delayMs).then(() => retry(fn, maxAttempts - 1, delayMs));
  });
}
