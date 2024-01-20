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
    const subgraphEndpoints = options?.subgraphs?.map((s) => s.url) ?? [];

    const driverConfig: ApolloGatewayDriverConfig = {
      gateway: {
        supergraphSdl: subgraphEndpoints.length > 0
          ? {
              type: 'url' as const,
              url: subgraphEndpoints,
            }
          : true,
      },
      server: options?.server,
    };

    return {
      module: GraphQLGatewayModule,
      imports: [
        GraphQLModule.forRoot<ApolloGatewayDriverConfig>({
          driver: ApolloGatewayDriver,
          ...driverConfig,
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
