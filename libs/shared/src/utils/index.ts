import {
  PAGINATION_DEFAULTS,
  type PaginatedResult,
} from '../constants/index.js';
import type { PaginationParams, Result, AsyncResult } from '../types/index.js';

export function generateId(prefix = ''): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  delayMs = 1000,
): Promise<T> {
  return fn().catch((err) => {
    if (maxAttempts <= 1) throw err;
    return sleep(delayMs).then(() => retry(fn, maxAttempts - 1, delayMs));
  });
}

// Result helpers
export function success<T>(data: T): Result<T, never> {
  return { success: true, data };
}

export function failure<E = string>(error: E, code?: string): Result<never, E> {
  return { success: false, error, code };
}

// Pagination helpers
export function getPaginationParams(page?: number, limit?: number) {
  const validPage = Math.max(1, page || PAGINATION_DEFAULTS.PAGE);
  const validLimit = Math.min(
    Math.max(1, limit || PAGINATION_DEFAULTS.LIMIT),
    PAGINATION_DEFAULTS.MAX_LIMIT,
  );
  const offset = (validPage - 1) * validLimit;
  return { page: validPage, limit: validLimit, offset };
}

export function createPaginatedResult<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResult<T> {
  const totalPages = Math.ceil(total / limit);
  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}
