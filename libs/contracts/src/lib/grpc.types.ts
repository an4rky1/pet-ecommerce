export interface GrpcAuthService {
  Login: (request: {
    email: string;
    password: string;
  }) => Promise<GrpcAuthResponse>;
  Register: (request: {
    email: string;
    password: string;
    name: string;
  }) => Promise<GrpcAuthResponse>;
  ValidateToken: (request: {
    token: string;
  }) => Promise<GrpcValidateTokenResponse>;
  RefreshToken: (request: {
    refreshToken: string;
  }) => Promise<GrpcAuthResponse>;
  Logout: (request: { userId: string }) => Promise<GrpcLogoutResponse>;
}

export interface GrpcUserService {
  GetUser: (request: { email: string }) => Promise<GrpcUserResponse>;
  GetUserById: (request: { id: string }) => Promise<GrpcUserResponse>;
  UpdateUser: (request: {
    id: string;
    name?: string;
    email?: string;
    avatar?: string;
  }) => Promise<GrpcUserResponse>;
  DeleteUser: (request: { id: string }) => Promise<GrpcDeleteUserResponse>;
  ListUsers: (request: {
    page: number;
    limit: number;
  }) => Promise<GrpcListUsersResponse>;
}

export interface GrpcPaymentService {
  CreatePaymentIntent: (request: {
    orderId: string;
    userId: string;
    provider: string;
  }) => Promise<GrpcPaymentIntentResponse>;
  GetPayment: (request: { paymentId: string }) => Promise<GrpcPaymentResponse>;
}

export interface GrpcAuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
}

export interface GrpcValidateTokenResponse {
  isValid: boolean;
  userId: string;
  email: string;
}

export interface GrpcLogoutResponse {
  success: boolean;
}

export interface GrpcUserResponse {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GrpcDeleteUserResponse {
  success: boolean;
}

export interface GrpcListUsersResponse {
  users: GrpcUserResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GrpcPaymentIntentResponse {
  success: boolean;
  paymentId: string;
  clientSecret: string;
  amount: number;
  provider: string;
}

export interface GrpcPaymentResponse {
  success: boolean;
  paymentId: string;
  orderId: string;
  userId: string;
  amount: number;
  provider: string;
  status: string;
  providerPaymentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GrpcProductResponse {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GrpcListProductsResponse {
  products: GrpcProductResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GrpcDeleteProductResponse {
  success: boolean;
}

import { Observable } from 'rxjs';

export interface GrpcCategoryService {
  GetCategoryById(data: { id: string }): Observable<GrpcCategoryResponse>;
  ListCategories(data: {
    page: number;
    limit: number;
  }): Observable<GrpcListCategoriesResponse>;
  CreateCategory(data: {
    name: string;
    description?: string;
  }): Observable<GrpcCategoryResponse>;
  UpdateCategory(data: {
    id: string;
    name?: string;
    description?: string;
  }): Observable<GrpcCategoryResponse>;
  DeleteCategory(data: { id: string }): Observable<GrpcDeleteCategoryResponse>;
}

export interface GrpcCategoryResponse {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GrpcListCategoriesResponse {
  categories: GrpcCategoryResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GrpcDeleteCategoryResponse {
  success: boolean;
}

export interface GrpcProductService {
  GetProductById(data: { id: string }): Observable<GrpcProductResponse>;
  ListProducts(data: {
    page: number;
    limit: number;
  }): Observable<GrpcListProductsResponse>;
  CreateProduct(data: {
    name: string;
    description: string;
    price: number;
    sku: string;
    stock: number;
  }): Observable<GrpcProductResponse>;
  UpdateProduct(data: {
    id: string;
    name?: string;
    description?: string;
    price?: number;
    sku?: string;
    stock?: number;
  }): Observable<GrpcProductResponse>;
  DeleteProduct(data: { id: string }): Observable<GrpcDeleteProductResponse>;
}
