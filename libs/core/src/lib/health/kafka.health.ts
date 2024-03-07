import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';
import { Kafka } from 'kafkajs';

@Injectable()
export class KafkaHealthIndicator extends HealthIndicator {
  private readonly brokers = (
    process.env.KAFKA_BROKERS ?? 'localhost:9092'
  ).split(',');

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const kafka = new Kafka({
      clientId: 'health-check',
      brokers: this.brokers,
    });
    const admin = kafka.admin();
    try {
      await admin.connect();
      await admin.describeCluster();
      await admin.disconnect();
      return this.getStatus(key, true);
    } catch (e) {
      // eslint-disable-next-line no-empty
      try {
        await admin.disconnect();
      } catch {
        /* ignore */
      }
      return this.getStatus(key, false, { error: (e as Error).message });
    }
  }
}
