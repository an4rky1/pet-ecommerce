import { JwtGuard } from './jwt.guard';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';

describe('JwtGuard', () => {
  let guard: JwtGuard;

  beforeEach(() => {
    guard = new JwtGuard();
  });

  it('should throw if no authorization header', () => {
    const context = createMockContext({});

    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
    expect(() => guard.canActivate(context)).toThrow('Missing authorization header');
  });

  it('should throw if token is not Bearer', () => {
    const context = createMockContext({ authorization: 'Basic token123' });

    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
    expect(() => guard.canActivate(context)).toThrow('Missing authorization header');
  });

  it('should pass if valid JWT token is provided', () => {
    const payload = JSON.stringify({ sub: 'user-123', email: 'test@example.com' });
    const token = `header.${Buffer.from(payload).toString('base64')}.signature`;
    const context = createMockContext({ authorization: `Bearer ${token}` });

    const result = guard.canActivate(context);

    expect(result).toBe(true);
  });
});

function createMockContext(headers: Record<string, string>): jest.Mocked<ExecutionContext> {
  return {
    switchToHttp: jest.fn().mockReturnValue({
      getRequest: jest.fn().mockReturnValue({ headers }),
    }),
  } as unknown as jest.Mocked<ExecutionContext>;
}
