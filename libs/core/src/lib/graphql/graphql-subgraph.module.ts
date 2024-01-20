import { DynamicModule, Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { join } from 'path';

@Module({})
export class GraphQLSubgraphModule {
  static forRoot(options?: { autoSchemaFile?: string | boolean; path?: string }): DynamicModule {
    return {
      module: GraphQLSubgraphModule,
      imports: [
        GraphQLModule.forRoot<ApolloFederationDriverConfig>({
          driver: ApolloFederationDriver,
          autoSchemaFile: options?.autoSchemaFile ?? join(process.cwd(), 'src/schema.gql'),
          path: options?.path ?? '/graphql',
          buildSchemaOptions: {
            numberScalarMode: 'integer',
          },
        }),
      ],
      exports: [GraphQLModule],
    };
  }
}
