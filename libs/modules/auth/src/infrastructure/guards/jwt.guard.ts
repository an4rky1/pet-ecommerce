import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class JwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Missing authorization header');
    }

    const payload = this.decodeToken(token);
    if (!payload) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const requestWithUser = request as unknown as Record<string, unknown>;
    requestWithUser['user'] = payload;
    return true;
  }

  private extractToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader) return null;

    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : null;
  }

  private decodeToken(token: string): Record<string, unknown> | null {
    try {
      const payload = Buffer.from(token.split('.')[1], 'base64').toString();
      return JSON.parse(payload) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}
