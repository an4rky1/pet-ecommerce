import { Test } from '@nestjs/testing';
import { IEventPublisher } from '@org/core';
import { JwtTokenService, JwtPayload } from '../../application/services';
import { RefreshTokenCommandHandler, RefreshTokenResult } from '../../application/handlers/refresh-token.handler';
import { RefreshTokenCommand } from '../../application/commands/refresh-token.command';
import { ValidateTokenQueryHandler, ValidateTokenResult } from '../../application/handlers/validate-token.handler';
import { ValidateTokenQuery } from '../../application/queries/validate-token.query';

const mockJwtTokenService: Partial<JwtTokenService> = {
  generateAccessToken: jest.fn().mockReturnValue('new-access-token'),
  generateRefreshToken: jest.fn().mockReturnValue('new-refresh-token'),
  verifyRefreshToken: jest.fn().mockReturnValue({ sub: 'user-1', email: 'test@example.com' }),
  verifyAccessToken: jest.fn().mockReturnValue({ sub: 'user-1', email: 'test@example.com' }),
};

const mockEventPublisher: Partial<IEventPublisher> = {
  publish: jest.fn(),
};

describe('RefreshTokenCommandHandler', () => {
  let handler: RefreshTokenCommandHandler;
  let jwtTokenService: JwtTokenService;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        RefreshTokenCommandHandler,
        { provide: JwtTokenService, useFactory: () => mockJwtTokenService },
        { provide: IEventPublisher, useFactory: () => mockEventPublisher },
      ],
    }).compile();

    handler = module.get(RefreshTokenCommandHandler);
    jwtTokenService = module.get(JwtTokenService);
    eventPublisher = module.get(IEventPublisher);
  });

  it('should generate new token pair', async () => {
    const command = new RefreshTokenCommand('valid-refresh-token');
    const result: RefreshTokenResult = await handler.execute(command);

    expect(result).toEqual({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });
  });

  it('should verify refresh token before generating new tokens', async () => {
    const command = new RefreshTokenCommand('valid-refresh-token');
    await handler.execute(command);

    expect(jwtTokenService.verifyRefreshToken).toHaveBeenCalledWith('valid-refresh-token');
  });

  it('should publish TokenRefreshedEvent', async () => {
    const command = new RefreshTokenCommand('valid-refresh-token', '192.168.1.1', 'Mozilla');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: expect.any(String),
        userId: 'user-1',
        ip: '192.168.1.1',
      })
    );
  });
});

describe('ValidateTokenQueryHandler', () => {
  let handler: ValidateTokenQueryHandler;
  let jwtTokenService: JwtTokenService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ValidateTokenQueryHandler,
        { provide: JwtTokenService, useFactory: () => mockJwtTokenService },
      ],
    }).compile();

    handler = module.get(ValidateTokenQueryHandler);
    jwtTokenService = module.get(JwtTokenService);
  });

  it('should return valid result for valid token', async () => {
    const query = new ValidateTokenQuery('valid-token');
    const result: ValidateTokenResult = await handler.execute(query);

    expect(result).toEqual({
      isValid: true,
      userId: 'user-1',
      email: 'test@example.com',
    });
  });

  it('should return invalid result for invalid token', async () => {
    jest.spyOn(jwtTokenService, 'verifyAccessToken').mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const query = new ValidateTokenQuery('invalid-token');
    const result: ValidateTokenResult = await handler.execute(query);

    expect(result).toEqual({
      isValid: false,
      userId: '',
      email: '',
    });
  });
});
