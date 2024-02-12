import { DeviceInfoData, IpInfoData } from '../../domain/value-objects';

export class LoginCommand {
  constructor(
    readonly email: string,
    readonly password: string,
    readonly token: string,
    readonly refreshTokenHash: string,
    readonly deviceInfo: DeviceInfoData,
    readonly ipInfo: IpInfoData,
    readonly sessionTtlMs: number = 7 * 24 * 60 * 60 * 1000,
  ) {}
}
