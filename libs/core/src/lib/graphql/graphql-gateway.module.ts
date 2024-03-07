import { DynamicModule, Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloGatewayDriver, ApolloGatewayDriverConfig } from '@nestjs/apollo';
import {
  GraphQLGatewayModuleOptions,
  GRAPHQL_MODULE_OPTIONS,
} from './graphql.interface';

@Module({})
export class GraphQLGatewayModule {
  static forRoot(options?: GraphQLGatewayModuleOptions): DynamicModule {
    const gatewayConfig: ApolloGatewayDriverConfig['gateway'] = {};

    return {
      module: GraphQLGatewayModule,
      imports: [
        GraphQLModule.forRoot<ApolloGatewayDriverConfig>({
          driver: ApolloGatewayDriver,
          gateway: gatewayConfig,
          server: options?.server,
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
