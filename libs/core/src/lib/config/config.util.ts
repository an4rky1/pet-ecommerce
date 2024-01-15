import { existsSync } from 'fs';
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

  const content = require('fs').readFileSync(filePath, 'utf-8');

  return content
    .split('\n')
    .filter((line: string) => line.trim() && !line.trim().startsWith('#'))
    .reduce<Record<string, string>>((acc: Record<string, string>, line: string) => {
      const delimiter = line.indexOf('=');
      if (delimiter === -1) return acc;

      const key = line.substring(0, delimiter).trim();
      const value = line.substring(delimiter + 1).trim();
      const unquotedValue = value.replace(/^["']|["']$/g, '');

      acc[key] = unquotedValue;
      return acc;
    }, {});
}
