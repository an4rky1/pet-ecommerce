export interface GrpcAuthService {
  Login: (request: { email: string; password: string }) => Promise<GrpcAuthResponse>;
  Register: (request: { email: string; password: string; name: string }) => Promise<GrpcAuthResponse>;
  ValidateToken: (request: { token: string }) => Promise<GrpcValidateTokenResponse>;
  RefreshToken: (request: { refreshToken: string }) => Promise<GrpcAuthResponse>;
  Logout: (request: { userId: string }) => Promise<GrpcLogoutResponse>;
}

export interface GrpcUserService {
  GetUser: (request: { email: string }) => Promise<GrpcUserResponse>;
  GetUserById: (request: { id: string }) => Promise<GrpcUserResponse>;
  UpdateUser: (request: { id: string; name?: string; email?: string; avatar?: string }) => Promise<GrpcUserResponse>;
  DeleteUser: (request: { id: string }) => Promise<GrpcDeleteUserResponse>;
  ListUsers: (request: { page: number; limit: number }) => Promise<GrpcListUsersResponse>;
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
