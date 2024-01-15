import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: 'api-gateway',
      description: 'API Gateway for org SaaS platform',
      endpoints: {
        rest: '/api',
        graphql: '/graphql',
        health: '/health',
      },
    };
  }
}
