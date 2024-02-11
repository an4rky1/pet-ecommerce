export interface IpInfoData {
  ip: string;
  country?: string;
  city?: string;
}

export class IpInfo {
  constructor(
    readonly ip: string,
    readonly country?: string,
    readonly city?: string,
  ) {}

  static create(data: IpInfoData): IpInfo {
    return new IpInfo(data.ip, data.country, data.city);
  }

  toJSON(): IpInfoData {
    return {
      ip: this.ip,
      country: this.country,
      city: this.city,
    };
  }
}
