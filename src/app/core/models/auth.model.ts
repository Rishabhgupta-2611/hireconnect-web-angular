export enum UserRole {
  CANDIDATE = 'CANDIDATE',
  RECRUITER = 'RECRUITER',
  ADMIN = 'ADMIN'
}

export interface LoginRequest {
  email: string;
  password?: string;
  provider?: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  userId: string;
  role: UserRole;
  email: string;
}

export interface RegisterRequest {
  email: string;
  password?: string;
  role: UserRole | string;
  fullName?: string;
  mobile?: string;
}
