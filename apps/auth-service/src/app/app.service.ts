import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: 'auth-service',
      description: 'Authentication and authorization service',
      endpoints: {
        rest: '/api',
        grpc: 'localhost:50051',
        health: '/health',
      },
    };
  }
}
