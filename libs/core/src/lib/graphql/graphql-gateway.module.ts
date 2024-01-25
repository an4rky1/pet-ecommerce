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
    const apolloKey = process.env.APOLLO_KEY;
    const graphRef = process.env.APOLLO_GRAPH_REF ?? 'api-saas@current';

    let gatewayConfig: ApolloGatewayDriverConfig['gateway'];

    if (apolloKey) {
      gatewayConfig = {
        apollo: { key: apolloKey, graphRef },
        supergraphSdl: { type: 'managed-federation' as const },
      };
    } else {
      gatewayConfig = { supergraphSdl: true };
    }

    return {
      module: GraphQLGatewayModule,
      imports: [
        GraphQLModule.forRoot<ApolloGatewayDriverConfig>({
          driver: ApolloGatewayDriver,
          gateway: gatewayConfig,
          server: {
            ...options?.server,
            plugins: options?.server?.plugins ?? [],
            stopOnTermination: false,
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
