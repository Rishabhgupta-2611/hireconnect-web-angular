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
  const token = tokenStorage.getToken();

  const skipAuthUrls = ['/api/v1/auth/login', '/api/v1/auth/register', '/api/v1/auth/refresh'];
  const shouldSkipAuth = skipAuthUrls.some(url => req.url.includes(url));

  if (token && !shouldSkipAuth) {
    authReq = addTokenHeader(req, token);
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
  return request.clone({ headers: request.headers.set('Authorization', 'Bearer ' + token) });
}

function handle401Error(request: HttpRequest<any>, next: HttpHandlerFn, tokenStorage: TokenStorage, authService: Auth, router: Router): Observable<any> {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    const refreshToken = tokenStorage.getRefreshToken();

    if (refreshToken) {
      return authService.refreshToken(refreshToken).pipe(
        switchMap((response: any) => {
          isRefreshing = false;
          // Note: authService.refreshToken already saves the new tokens via its tap()
          refreshTokenSubject.next(response.token);
          return next(addTokenHeader(request, response.token));
        }),
        catchError((err) => {
          isRefreshing = false;
          tokenStorage.clear();
          router.navigate(['/login']);
          return throwError(() => err);
        })
      );
    } else {
      isRefreshing = false;
      tokenStorage.clear();
      router.navigate(['/login']);
      return throwError(() => new Error('No refresh token available'));
    }
  } else {
    return refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap((jwt) => {
        return next(addTokenHeader(request, jwt));
      })
    );
  }
}
