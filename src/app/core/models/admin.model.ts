export interface AdminUserResponse {
  userId: string;
  email: string;
  mobileNumber: string;
  role: string;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
}
