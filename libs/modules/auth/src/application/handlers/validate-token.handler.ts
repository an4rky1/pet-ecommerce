import { Injectable } from '@nestjs/common';
import { IQueryHandler } from '@org/core';
import { ValidateTokenQuery } from '../queries/validate-token.query';
import { JwtTokenService } from '../services/jwt-token.service';

export interface ValidateTokenResult {
  isValid: boolean;
  userId: string;
  email: string;
}

@Injectable()
export class ValidateTokenQueryHandler implements IQueryHandler<ValidateTokenQuery, ValidateTokenResult> {
  constructor(private readonly jwtTokenService: JwtTokenService) {}

  async execute(query: ValidateTokenQuery): Promise<ValidateTokenResult> {
    try {
      const payload = this.jwtTokenService.verifyAccessToken(query.accessToken);
      return {
        isValid: true,
        userId: payload.sub,
        email: payload.email,
      };
    } catch {
      return {
        isValid: false,
        userId: '',
        email: '',
      };
    }
  }
}
