import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';

export function resolveEnvPath(filePath?: string): string {
  if (filePath && existsSync(filePath)) {
    return resolve(filePath);
  }

  const candidates = [
    resolve(process.cwd(), '.env'),
    resolve(process.cwd(), '.env.local'),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return '';
}

export function parseEnvFile(filePath: string): Record<string, string> {
  if (!filePath || !existsSync(filePath)) {
    return {};
  }

  const content = readFileSync(filePath, 'utf-8');

  const result: Record<string, string> = {};

  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const delimiter = trimmed.indexOf('=');
    if (delimiter === -1) continue;

    const key = trimmed.substring(0, delimiter).trim();
    const value = trimmed.substring(delimiter + 1).trim().replace(/^["']|["']$/g, '');

    result[key] = value;
  }

  return result;
}
