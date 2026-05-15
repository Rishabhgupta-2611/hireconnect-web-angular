import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { TokenStorage } from '../services/token-storage';
import { Auth } from '../services/auth';
import { BehaviorSubject, throwError, Observable } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';

let isRefreshing = false;
let refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorage);
  const authService = inject(Auth);
  const router = inject(Router);

  let authReq = req;
  const token = tokenStorage.getToken(); // Will be null with cookie flow, but kept for compatibility

  const skipAuthUrls = ['/api/v1/auth/login', '/api/v1/auth/register', '/api/v1/auth/refresh'];
  const shouldSkipAuth = skipAuthUrls.some(url => req.url.includes(url));

  // Always include withCredentials: true for cookie support
  // Add Authorization header only if token exists (legacy flow)
  if (token && !shouldSkipAuth) {
    authReq = addTokenHeader(req, token);
  } else {
    // Ensure withCredentials: true even without Authorization header
    authReq = req.clone({ withCredentials: true });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !shouldSkipAuth) {
        return handle401Error(authReq, next, tokenStorage, authService, router);
      }
      return throwError(() => error);
    })
  );
};

function addTokenHeader(request: HttpRequest<any>, token: string) {
  return request.clone({ 
    headers: request.headers.set('Authorization', 'Bearer ' + token),
    withCredentials: true 
  });
}

function handle401Error(request: HttpRequest<any>, next: HttpHandlerFn, tokenStorage: TokenStorage, authService: Auth, router: Router): Observable<any> {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    // For cookie flow, refresh token is in HttpOnly cookie
    // Call refresh without body, backend will read from cookie
    return authService.refreshToken().pipe(
      switchMap((response: any) => {
        isRefreshing = false;
        // Note: authService.refreshToken updates cookies via backend
        // For legacy compatibility, if token exists in response, use it
        const token = response?.token || null;
        refreshTokenSubject.next(token);
        return token ? next(addTokenHeader(request, token)) : next(request);
      }),
      catchError((err) => {
        isRefreshing = false;
        tokenStorage.clear();
        router.navigate(['/login']);
        return throwError(() => err);
      })
    );
  } else {
    return refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap((token) => {
        return token ? next(addTokenHeader(request, token)) : next(request);
      })
    );
  }
}
