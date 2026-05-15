import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';

export interface AdminUserResponse {
  userId: string;
  email: string;
  mobileNumber: string;
  role: string;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminUsers {
  private api = inject(Api);

  getAllUsers(): Observable<AdminUserResponse[]> {
    return this.api.get<AdminUserResponse[]>('/auth/admin/users');
  }

  suspendUser(userId: string): Observable<AdminUserResponse> {
    return this.api.patch<AdminUserResponse>(`/auth/admin/users/${userId}/suspend`, {});
  }

  activateUser(userId: string): Observable<AdminUserResponse> {
    return this.api.patch<AdminUserResponse>(`/auth/admin/users/${userId}/activate`, {});
  }
}
