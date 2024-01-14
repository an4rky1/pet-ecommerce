import { DynamicModule, Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import {
  GraphQLFederationModuleOptions,
  GRAPHQL_MODULE_OPTIONS,
} from './graphql.interface';
import { join } from 'path';

@Module({})
export class GraphQLFederationModule {
  static forRoot(options?: GraphQLFederationModuleOptions): DynamicModule {
    return {
      module: GraphQLFederationModule,
      imports: [
        GraphQLModule.forRoot<ApolloDriverConfig>({
          driver: ApolloDriver,
          autoSchemaFile: options?.autoSchemaFile ?? join(process.cwd(), 'src/schema.gql'),
          sortSchema: options?.sortSchema ?? true,
          path: options?.path ?? '/graphql',
          playground: options?.playground ?? false,
          buildSchemaOptions: options?.buildSchemaOptions,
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
