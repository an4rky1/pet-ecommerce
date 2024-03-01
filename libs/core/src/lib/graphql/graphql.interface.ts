import { z } from 'zod';

export const graphqlSchema = z.object({
  GRAPHQL_PATH: z.string().default('/graphql'),
  GRAPHQL_PLAYGROUND: z.coerce.boolean().default(false),
});

export type GraphqlConfig = z.infer<typeof graphqlSchema>;

export interface GraphQLFederationModuleOptions {
  path?: string;
  autoSchemaFile?: string | boolean;
  sortSchema?: boolean;
  playground?: boolean;
  buildSchemaOptions?: {
    numberScalarMode?: 'integer' | 'float';
  };
}

export interface GraphQLGatewayModuleOptions {
  path?: string;
  subgraphs?: Array<{
    name: string;
    url: string;
  }>;
  server?: Record<string, unknown>;
}

export const GRAPHQL_MODULE_OPTIONS = Symbol('GRAPHQL_MODULE_OPTIONS');
