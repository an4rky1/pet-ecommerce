import { DeviceInfoData, IpInfoData } from '../../domain/value-objects';
import { randomUUID } from 'crypto';

export class LoginCommand {
  readonly token: string;
  readonly refreshTokenHash: string;

  constructor(
    readonly email: string,
    readonly password: string,
    readonly deviceInfo: DeviceInfoData = { userAgent: '', deviceName: '', os: '', browser: '' },
    readonly ipInfo: IpInfoData = { ip: '127.0.0.1' },
    readonly sessionTtlMs: number = 7 * 24 * 60 * 60 * 1000,
  ) {
    this.token = `tok_${randomUUID()}`;
    this.refreshTokenHash = `ref_${randomUUID()}`;
  }
}
