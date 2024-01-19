import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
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

  @Get('version')
  getVersion() {
    return { version: '1.0.0', service: 'api-gateway' };
  }
}
