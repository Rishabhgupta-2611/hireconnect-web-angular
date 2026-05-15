import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TokenStorage {
  private readonly ROLE_KEY = 'user_role';
  private readonly EMAIL_KEY = 'user_email';
  private readonly USER_ID_KEY = 'user_id';

  // JWT tokens are now stored in HttpOnly cookies by the backend
  // These methods are kept for backward compatibility but should not be used
  // saveToken(token: string): void {
  //   // No-op - tokens are stored in HttpOnly cookies
  //   console.warn('Token storage via localStorage is deprecated. Using HttpOnly cookies instead.');
  // }

  // getToken(): string | null {
  //   // No-op - tokens are stored in HttpOnly cookies
  //   return null;
  // }

  saveToken(token: string): void {
  localStorage.setItem('auth_token', token); // ✅ actually save it
}

  getToken(): string | null {
  return localStorage.getItem('auth_token'); // ✅ actually read it
}

  removeToken(): void {
    // No-op - tokens are stored in HttpOnly cookies
  }

  saveRefreshToken(token: string): void {
    // No-op - tokens are stored in HttpOnly cookies
    console.warn('Refresh token storage via localStorage is deprecated. Using HttpOnly cookies instead.');
  }

  getRefreshToken(): string | null {
    // No-op - tokens are stored in HttpOnly cookies
    return null;
  }

  removeRefreshToken(): void {
    // No-op - tokens are stored in HttpOnly cookies
  }

  saveUser(role: string, email: string, userId?: string): void {
    localStorage.setItem(this.ROLE_KEY, role);
    localStorage.setItem(this.EMAIL_KEY, email);
    if (userId) {
      localStorage.setItem(this.USER_ID_KEY, userId);
    }
  }

  clear(): void {
  localStorage.removeItem('auth_token');  // ✅ add this
  localStorage.removeItem(this.ROLE_KEY);
  localStorage.removeItem(this.EMAIL_KEY);
  localStorage.removeItem(this.USER_ID_KEY);
}

  // clear(): void {
  //   // Only clear user state, JWT tokens are stored in HttpOnly cookies
  //   localStorage.removeItem(this.ROLE_KEY);
  //   localStorage.removeItem(this.EMAIL_KEY);
  //   localStorage.removeItem(this.USER_ID_KEY);
  // }

  decodeTokenSafely(): any {
    // No-op - tokens are stored in HttpOnly cookies and not accessible from JavaScript
    return null;
  }

  getRole(): string | null {
    // Get role from localStorage (set by validate endpoint or login response)
    return localStorage.getItem(this.ROLE_KEY);
  }

  getEmail(): string | null {
    // Get email from localStorage (set by validate endpoint or login response)
    return localStorage.getItem(this.EMAIL_KEY);
  }

  getUserId(): string | null {
    // Get userId from localStorage (set by validate endpoint or login response)
    return localStorage.getItem(this.USER_ID_KEY);
  }
}
