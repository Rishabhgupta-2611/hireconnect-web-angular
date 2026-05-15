import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { AdminUserResponse } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class Admin {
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
