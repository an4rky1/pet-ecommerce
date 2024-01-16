import { z } from 'zod';

export const grpcClientSchema = z.object({
  GRPC_PACKAGE: z.string(),
  GRPC_PROTO_PATH: z.string(),
  GRPC_URL: z.string(),
});

export const grpcServerSchema = z.object({
  GRPC_PACKAGE: z.string(),
  GRPC_PROTO_PATH: z.string(),
  GRPC_PORT: z.coerce.number(),
});

export type GrpcClientConfig = z.infer<typeof grpcClientSchema>;
export type GrpcServerConfig = z.infer<typeof grpcServerSchema>;

export interface GrpcClientOptions {
  name: string;
  package: string;
  protoPath: string;
  url: string;
  loader?: GrpcLoaderOptions;
}

export interface GrpcServerOptions {
  package: string;
  protoPath: string;
  url: string;
  loader?: GrpcLoaderOptions;
}

export interface GrpcLoaderOptions {
  keepCase?: boolean;
  alternateCommentMode?: boolean;
  longs?: (...args: unknown[]) => unknown;
  enums?: (...args: unknown[]) => unknown;
  bytes?: (...args: unknown[]) => unknown;
  defaults?: boolean;
  oneofs?: boolean;
  includeDirs?: string[];
}

export const GRPC_CLIENT_OPTIONS = 'GRPC_CLIENT_OPTIONS';
export const GRPC_SERVER_OPTIONS = 'GRPC_SERVER_OPTIONS';
