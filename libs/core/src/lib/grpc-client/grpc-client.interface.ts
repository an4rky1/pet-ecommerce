import { z } from 'zod';

export const grpcClientSchema = z.object({
  GRPC_PACKAGE: z.string(),
  GRPC_PROTO_PATH: z.string(),
  GRPC_URL: z.string(),
});

export type GrpcClientConfig = z.infer<typeof grpcClientSchema>;

export interface GrpcClientModuleOptions {
  name: string;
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

export const GRPC_CLIENT_OPTIONS = 'GRPC_CLIENT_OPTIONS';
