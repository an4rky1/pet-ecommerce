import { z } from 'zod';

export const grpcServerSchema = z.object({
  GRPC_PACKAGE: z.string(),
  GRPC_PROTO_PATH: z.string(),
  GRPC_PORT: z.coerce.number(),
});

export type GrpcServerConfig = z.infer<typeof grpcServerSchema>;

export interface GrpcServerModuleOptions {
  package: string;
  protoPath: string;
  url: string;
  loader?: {
    keepCase: boolean;
    longs: string;
    enums: string;
    defaults: boolean;
    oneofs: boolean;
  };
}

export const GRPC_SERVER_OPTIONS = 'GRPC_SERVER_OPTIONS';
