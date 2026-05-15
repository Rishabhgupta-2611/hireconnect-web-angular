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
      if (response?.userId && response?.email && response?.role) {
        this.tokenStorage.saveToken(response.token);  // ✅ add this
        this.tokenStorage.saveUser(response.role, response.email, response.userId);
      }
    })
  );
}

register(userData: RegisterRequest): Observable<any> {
  return this.api.post('/auth/register', userData).pipe(
    tap((response: any) => {
      if (response?.userId && response?.email && response?.role) {
        this.tokenStorage.saveToken(response.token);  // ✅ add this
        this.tokenStorage.saveUser(response.role, response.email, response.userId);
      }
    })
  );
}

  // login(credentials: LoginRequest): Observable<LoginResponse> {
  //   return this.api.post<LoginResponse>('/auth/login', credentials).pipe(
  //     tap(response => {
  //       // Tokens are now stored in HttpOnly cookies by the backend
  //       // Store only lightweight user state in localStorage
  //       if (response && response.userId && response.email && response.role) {
  //         this.tokenStorage.saveUser(response.role, response.email, response.userId);
  //       }
  //     })
  //   );
  // }

  // register(userData: RegisterRequest): Observable<any> {
  //   return this.api.post('/auth/register', userData).pipe(
  //     tap((response: any) => {
  //       // Tokens are now stored in HttpOnly cookies by the backend
  //       // Store only lightweight user state in localStorage
  //       if (response && response.userId && response.email && response.role) {
  //         this.tokenStorage.saveUser(response.role, response.email, response.userId);
  //       }
  //     })
  //   );
  // }

  logout(): Observable<any> {
    return this.api.post('/auth/logout', {}).pipe(
      tap(() => {
        this.tokenStorage.clear();
      })
    );
  }


  refreshToken(): Observable<any> {
  return this.api.post('/auth/refresh', {}).pipe(
    tap((response: any) => {
      if (response?.token) {
        this.tokenStorage.saveToken(response.token);  // ✅ add this
      }
      if (response?.userId && response?.email && response?.role) {
        this.tokenStorage.saveUser(response.role, response.email, response.userId);
      }
    })
  );
}

  // refreshToken(): Observable<any> {
  //   // Refresh token is stored in HttpOnly cookie, no need to send it in body
  //   return this.api.post('/auth/refresh', {}).pipe(
  //     tap((response: any) => {
  //       // Tokens are updated in HttpOnly cookies by the backend
  //       // Update user state if provided
  //       if (response && response.userId && response.email && response.role) {
  //         this.tokenStorage.saveUser(response.role, response.email, response.userId);
  //       }
  //     })
  //   );
  // }

  validateToken(): Observable<any> {
    return this.api.get('/auth/validate').pipe(
      tap((response: any) => {
        // Store user info from validate endpoint
        if (response && response.role && response.email) {
          this.tokenStorage.saveUser(response.role, response.email, response.userId);
        }
      })
    );
  }

  isLoggedIn(): boolean {
    // Check only for user state, tokens are stored in HttpOnly cookies
    return !!this.tokenStorage.getRole();
  }

  getCurrentUserRole(): string | null {
    return this.tokenStorage.getRole();
  }
}
