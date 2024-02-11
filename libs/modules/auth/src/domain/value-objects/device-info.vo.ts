export interface DeviceInfoData {
  userAgent: string;
  deviceName: string;
  os: string;
  browser: string;
}

export class DeviceInfo {
  constructor(
    readonly userAgent: string,
    readonly deviceName: string,
    readonly os: string,
    readonly browser: string,
  ) {}

  static create(data: DeviceInfoData): DeviceInfo {
    return new DeviceInfo(
      data.userAgent,
      data.deviceName,
      data.os,
      data.browser,
    );
  }

  toJSON(): DeviceInfoData {
    return {
      userAgent: this.userAgent,
      deviceName: this.deviceName,
      os: this.os,
      browser: this.browser,
    };
  }
}
