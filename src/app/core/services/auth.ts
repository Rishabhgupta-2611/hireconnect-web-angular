import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Api } from './api';
import { TokenStorage } from './token-storage';
import { LoginRequest, LoginResponse, RegisterRequest, UserRole } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private api = inject(Api);
  private tokenStorage = inject(TokenStorage);

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('/auth/login', credentials).pipe(
      tap(response => {
        if (response && response.token) {
          this.tokenStorage.saveToken(response.token);
        }
        if (response && response.refreshToken) {
          this.tokenStorage.saveRefreshToken(response.refreshToken);
        }
      })
    );
  }

  register(userData: RegisterRequest): Observable<any> {
    return this.api.post('/auth/register', userData).pipe(
      tap((response: any) => {
        if (response && response.token) {
          this.tokenStorage.saveToken(response.token);
        }
        if (response && response.refreshToken) {
          this.tokenStorage.saveRefreshToken(response.refreshToken);
        }
      })
    );
  }

  logout(): Observable<any> {
    return this.api.post('/auth/logout', {}).pipe(
      tap(() => {
        this.tokenStorage.clear();
      })
    );
  }

  refreshToken(refreshTokenStr: string): Observable<any> {
    return this.api.post('/auth/refresh', { refreshToken: refreshTokenStr }).pipe(
      tap((response: any) => {
        if (response && response.token) {
          this.tokenStorage.saveToken(response.token);
        }
        if (response && response.refreshToken) {
          this.tokenStorage.saveRefreshToken(response.refreshToken);
        }
      })
    );
  }

  validateToken(): Observable<any> {
    return this.api.get('/auth/validate').pipe(
      tap((response: any) => {
        if (response && response.role) {
          this.tokenStorage.saveUser(response.role, response.email);
        }
      })
    );
  }

  isLoggedIn(): boolean {
    return !!this.tokenStorage.getToken() || !!this.tokenStorage.getRole();
  }

  getCurrentUserRole(): string | null {
    return this.tokenStorage.getRole();
  }
}
