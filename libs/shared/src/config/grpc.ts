import { getEnvValue } from './env.js';
import { PORT } from './ports.js';
import { PROJECT_ROOT } from './env.js';

const GRPC_PROTO_PATH = getEnvValue('GRPC_PROTO_PATH', '');

export const GRPC = {
  AUTH_PACKAGE: 'auth',
  AUTH_PROTO: GRPC_PROTO_PATH
    ? `${GRPC_PROTO_PATH}/auth.proto`
    : `${PROJECT_ROOT}/libs/contracts/src/domains/auth/proto/auth.proto`,
  AUTH_URL: `localhost:${PORT.GRPC_AUTH}`,

  USER_PACKAGE: 'user',
  USER_PROTO: GRPC_PROTO_PATH
    ? `${GRPC_PROTO_PATH}/user.proto`
    : `${PROJECT_ROOT}/libs/contracts/src/domains/user/proto/user.proto`,
  USER_URL: `localhost:${PORT.GRPC_USER}`,

  PRODUCT_PACKAGE: 'product',
  PRODUCT_PROTO: GRPC_PROTO_PATH
    ? `${GRPC_PROTO_PATH}/product.proto`
    : `${PROJECT_ROOT}/libs/contracts/src/domains/product/proto/product.proto`,
  PRODUCT_URL: `localhost:${PORT.GRPC_PRODUCT}`,

  CATEGORY_PACKAGE: 'category',
  CATEGORY_PROTO: GRPC_PROTO_PATH
    ? `${GRPC_PROTO_PATH}/category.proto`
    : `${PROJECT_ROOT}/libs/contracts/src/domains/category/proto/category.proto`,
  CATEGORY_URL: `localhost:${PORT.GRPC_CATEGORY}`,

  NOTIFICATION_PACKAGE: 'notification',
  NOTIFICATION_PROTO: GRPC_PROTO_PATH
    ? `${GRPC_PROTO_PATH}/notification.proto`
    : `${PROJECT_ROOT}/libs/contracts/src/domains/notification/proto/notification.proto`,
  NOTIFICATION_URL: `localhost:${PORT.GRPC_NOTIFICATION}`,
} as const;
