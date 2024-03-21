import { PORT, SERVICE } from './index.js';

export const getServiceConfig = (serviceName: keyof typeof SERVICE) => ({
  name: SERVICE[serviceName],
  port: PORT[`${serviceName.toUpperCase()}_` as keyof typeof PORT] as number,
  grpcPort: PORT[
    `GRPC_${serviceName.toUpperCase()}` as keyof typeof PORT
  ] as number,
});
