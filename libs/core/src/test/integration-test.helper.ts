import { TestingModule, Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TestPostgresContainer } from './test-containers';

export interface IntegrationTestSetup<T = any> {
  module: TestingModule;
  container: TestPostgresContainer;
  entities: any[];
}

export async function setupIntegrationTest<T = any>(options: {
  entities: any[];
  providers?: any[];
  imports?: any[];
}): Promise<IntegrationTestSetup<T>> {
  const container = await TestPostgresContainer.start();

  const module: TestingModule = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot({
        type: 'postgres',
        url: container.getConnectionUrl(),
        entities: options.entities,
        synchronize: true,
        logging: false,
      }),
      ...(options.imports || []),
    ],
    providers: options.providers || [],
  }).compile();

  return { module, container, entities: options.entities };
}

export async function teardownIntegrationTest(setup: IntegrationTestSetup): Promise<void> {
  await setup.module.close();
  await setup.container.stop();
}
