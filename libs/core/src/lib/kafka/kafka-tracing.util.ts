import { randomUUID } from 'crypto';
import type { KafkaMessageHeaders } from './kafka.interface';

export function createCorrelationId(): string {
  return randomUUID();
}

export function buildMessageHeaders(
  eventType: string,
  correlationId?: string,
  causationId?: string,
  source = 'unknown',
): KafkaMessageHeaders {
  const corrId = correlationId ?? createCorrelationId();

  return {
    correlationId: corrId,
    causationId: causationId ?? corrId,
    eventType,
    timestamp: new Date().toISOString(),
    source,
  };
}

export function extractCorrelationId(
  headers: Record<string, string | Buffer | undefined>,
): string | undefined {
  const val = headers['correlationId'];
  return val instanceof Buffer ? val.toString() : (val as string | undefined);
}

export function extractCausationId(
  headers: Record<string, string | Buffer | undefined>,
): string | undefined {
  const val = headers['causationId'];
  return val instanceof Buffer ? val.toString() : (val as string | undefined);
}
