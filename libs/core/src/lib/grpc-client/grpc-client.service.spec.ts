import { GrpcClientService } from './grpc-client.service';
import { of } from 'rxjs';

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

  it('should throw when send called before setClient', () => {
    expect(() => service.send('TestService', 'TestMethod', {})).toThrow(
      'gRPC client not initialized. Call setClient() first.',
    );
  });

  it('should accept mock client and call getService', () => {
    const mockService = {
      getUser: jest.fn().mockReturnValue(of({ id: '1', name: 'test' })),
    };

    const mockClient = {
      getService: jest.fn().mockReturnValue(mockService),
    };

    service.setClient(mockClient as any);

    const result = service.getService<typeof mockService>('UserService');

    expect(mockClient.getService).toHaveBeenCalledWith('UserService');
    expect(result).toBe(mockService);
  });
});
