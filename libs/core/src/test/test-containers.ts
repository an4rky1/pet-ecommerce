import { GenericContainer, StartedTestContainer, Wait } from 'testcontainers';

export class TestPostgresContainer {
  private container: StartedTestContainer;

  static async start(): Promise<TestPostgresContainer> {
    const container = await new GenericContainer('postgres:17-alpine')
      .withEnvironment({
        POSTGRES_USER: 'postgres',
        POSTGRES_PASSWORD: 'postgres',
        POSTGRES_DB: 'test_db',
      })
      .withExposedPorts(5432)
      .withWaitStrategy(Wait.forLogMessage('database system is ready to accept connections'))
      .start();

    return new TestPostgresContainer(container);
  }

  private constructor(container: StartedTestContainer) {
    this.container = container;
  }

  getConnectionUrl(): string {
    return `postgresql://postgres:postgres@${this.container.getHost()}:${this.container.getMappedPort(5432)}/test_db`;
  }

  async stop(): Promise<void> {
    await this.container.stop();
  }
}

export class TestRedisContainer {
  private container: StartedTestContainer;

  static async start(): Promise<TestRedisContainer> {
    const container = await new GenericContainer('redis:7-alpine')
      .withExposedPorts(6379)
      .withCommand(['redis-server', '--appendonly', 'yes'])
      .start();

    return new TestRedisContainer(container);
  }

  private constructor(container: StartedTestContainer) {
    this.container = container;
  }

  getConnectionUrl(): string {
    return `redis://${this.container.getHost()}:${this.container.getMappedPort(6379)}`;
  }

  async stop(): Promise<void> {
    await this.container.stop();
  }
}

export class TestKafkaContainer {
  private container: StartedTestContainer;

  static async start(): Promise<TestKafkaContainer> {
    const network = await new GenericContainer('confluentinc/cp-kafka:7.9.0')
      .withEnvironment({
        KAFKA_BROKER_ID: '1',
        KAFKA_ZOOKEEPER_CONNECT: 'localhost:2181',
        KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: 'PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT',
        KAFKA_ADVERTISED_LISTENERS: 'PLAINTEXT://localhost:29092,PLAINTEXT_HOST://localhost:9092',
        KAFKA_LISTENERS: 'PLAINTEXT://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9092',
        KAFKA_INTER_BROKER_LISTENER_NAME: 'PLAINTEXT',
        KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: '1',
        KAFKA_AUTO_CREATE_TOPICS_ENABLE: 'true',
      })
      .withExposedPorts(9092, 2181)
      .start();

    return new TestKafkaContainer(network);
  }

  private constructor(container: StartedTestContainer) {
    this.container = container;
  }

  getBrokers(): string[] {
    return [`${this.container.getHost()}:${this.container.getMappedPort(9092)}`];
  }

  async stop(): Promise<void> {
    await this.container.stop();
  }
}
