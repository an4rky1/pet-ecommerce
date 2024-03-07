import { Injectable, Inject, Optional } from '@nestjs/common';
import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { HTTP_MODULE_OPTIONS, type HttpModuleOptions } from './http.interface';

@Injectable()
export class HttpService {
  private client: AxiosInstance;

  constructor(
    @Optional()
    @Inject(HTTP_MODULE_OPTIONS)
    options?: HttpModuleOptions,
  ) {
    this.client = axios.create({
      timeout: options?.timeout ?? 5000,
      baseURL: options?.baseURL,
      headers: options?.headers,
    });
  }

  getClient(): AxiosInstance {
    return this.client;
  }

  async get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, config);
    return response.data;
  }

  async post<T = unknown, R = unknown>(
    url: string,
    data?: R,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(
      url,
      data,
      config,
    );
    return response.data;
  }

  async put<T = unknown, R = unknown>(
    url: string,
    data?: R,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data, config);
    return response.data;
  }

  async delete<T = unknown>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, config);
    return response.data;
  }

  async patch<T = unknown, R = unknown>(
    url: string,
    data?: R,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response: AxiosResponse<T> = await this.client.patch(
      url,
      data,
      config,
    );
    return response.data;
  }
}
