import { DynamicModule, Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import {
  ApolloGatewayDriver,
  ApolloGatewayDriverConfig,
} from '@nestjs/apollo';
import {
  GraphQLGatewayModuleOptions,
  GRAPHQL_MODULE_OPTIONS,
} from './graphql.interface';

@Module({})
export class GraphQLGatewayModule {
  static forRoot(options?: GraphQLGatewayModuleOptions): DynamicModule {
    const driverConfig: ApolloGatewayDriverConfig = {
      gateway: {
        supergraphSdl: {
          type: 'managed-federation' as const,
        },
      },
      server: {
        ...options?.server,
        plugins: options?.server?.plugins ?? [],
      },
    };

    return {
      module: GraphQLGatewayModule,
      imports: [
        GraphQLModule.forRoot<ApolloGatewayDriverConfig>({
          driver: ApolloGatewayDriver,
          ...driverConfig,
          apollo: {
            key: process.env.APOLLO_KEY ?? '',
            graphRef: process.env.APOLLO_GRAPH_REF ?? 'api-saas@current',
          },
        }),
      ],
      providers: [
        {
          provide: GRAPHQL_MODULE_OPTIONS,
          useValue: options,
        },
      ],
      exports: [GraphQLModule],
    };
  }
}
