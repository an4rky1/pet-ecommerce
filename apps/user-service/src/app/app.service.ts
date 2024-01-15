import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: 'user-service',
      description: 'User management service',
      endpoints: {
        rest: '/api',
        grpc: 'localhost:50052',
        health: '/health',
      },
    };
  }
}
