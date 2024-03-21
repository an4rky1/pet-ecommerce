// Domain exports (recommended)
export * as Auth from '../domains/auth/index.js';
export * as User from '../domains/user/index.js';
export * as Product from '../domains/product/index.js';
export * as Cart from '../domains/cart/index.js';
export * as Category from '../domains/category/index.js';

// Events (domain events)
export * as Events from '../domains/auth/events.js';
export * as UserEvents from '../domains/user/events.js';

// Legacy re-exports for backward compatibility
export * from '../domains/auth/dto.js';
export * from '../domains/auth/events.js';
export * from '../domains/user/dto.js';
export * from '../domains/user/events.js';

// Generated types (run: pnpm generate)
export * as GrpcTypes from '../generated/grpc/index.js';
export * as GraphQLTypes from '../generated/graphql/index.js';
