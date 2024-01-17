import { GrpcClientService } from './grpc.service';
import { of } from 'rxjs';
import { ClientGrpc } from '@nestjs/microservices';

describe('GrpcClientService', () => {
  let service: GrpcClientService;

  beforeEach(() => {
    service = new GrpcClientService();
  });

  it('should throw when getService called before setClient', () => {
    expect(() => service.getService('TestService')).toThrow(
      'gRPC client not initialized. Call setClient() first.',
    );
  });

  it('should accept mock client and call getService', () => {
    const mockService = {
      getUser: jest.fn().mockReturnValue(of({ id: '1', name: 'test' })),
    };

    const mockClient: jest.Mocked<ClientGrpc> = {
      getService: jest.fn().mockReturnValue(mockService),
      getClientByServiceName: jest.fn(),
    };

    service.setClient(mockClient);

    const result = service.getService<typeof mockService>('UserService');

    expect(mockClient.getService).toHaveBeenCalledWith('UserService');
    expect(result).toBe(mockService);
  });
});
