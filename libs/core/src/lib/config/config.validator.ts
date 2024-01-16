import { z } from 'zod';
import { baseEnvSchema } from './config.interface';
import { parseEnvFile, resolveEnvPath } from './config.util';

export function validateEnv(
  envFilePath?: string,
  customSchema?: z.ZodType,
): Record<string, unknown> {
  const resolvedPath = resolveEnvPath(envFilePath);
  const fileEnv = parseEnvFile(resolvedPath);

  const mergedEnv = { ...process.env, ...fileEnv };

  const schema = customSchema ?? baseEnvSchema;
  const result = schema.safeParse(mergedEnv);

  if (!result.success) {
    const missingVars = result.error.issues
      .map((err) => {
        const pathStr = err.path.map((p) => String(p)).join('.');
        return `  - ${pathStr}: ${err.message}`;
      })
      .join('\n');

    throw new Error(
      `Environment validation failed:\n${missingVars}`,
    );
  }

  return result.data as Record<string, unknown>;
}
