import { HttpErrorResponse, HttpEvent, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { authInterceptor } from './auth-interceptor';
import { Auth } from '../services/auth';
import { TokenStorage } from '../services/token-storage';

describe('authInterceptor', () => {
  let tokenStorage: {
    getToken: ReturnType<typeof vi.fn>;
    clear: ReturnType<typeof vi.fn>;
  };
  let auth: {
    refreshToken: ReturnType<typeof vi.fn>;
  };
  let router: {
    navigate: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    tokenStorage = {
      getToken: vi.fn(),
      clear: vi.fn()
    };

    auth = {
      refreshToken: vi.fn()
    };

    router = {
      navigate: vi.fn().mockResolvedValue(true)
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: TokenStorage, useValue: tokenStorage },
        { provide: Auth, useValue: auth },
        { provide: Router, useValue: router }
      ]
    });
  });

  function invoke(
    request: HttpRequest<unknown>,
    next: (req: HttpRequest<unknown>) => Observable<HttpEvent<unknown>>
  ) {
    return TestBed.runInInjectionContext(() => authInterceptor(request, next));
  }

  it('adds the bearer token and withCredentials to protected requests', async () => {
    tokenStorage.getToken.mockReturnValue('access-token');
    const next = vi.fn((request: HttpRequest<unknown>) =>
      of(new HttpResponse({ status: 200, body: request.headers.get('Authorization') }))
    );

    const response = await firstValueFrom(
      invoke(new HttpRequest('GET', 'http://localhost/api/v1/jobs/private'), next)
    );

    const forwardedRequest = next.mock.calls[0][0] as HttpRequest<unknown>;

    expect(forwardedRequest.headers.get('Authorization')).toBe('Bearer access-token');
    expect(forwardedRequest.withCredentials).toBe(true);
    expect((response as HttpResponse<string>).body).toBe('Bearer access-token');
  });

  it('skips the authorization header for login requests while keeping withCredentials', async () => {
    tokenStorage.getToken.mockReturnValue('access-token');
    const next = vi.fn((request: HttpRequest<unknown>) =>
      of(new HttpResponse({ status: 200, body: request.headers.get('Authorization') }))
    );

    await firstValueFrom(
      invoke(new HttpRequest('POST', 'http://localhost/api/v1/auth/login', {}), next)
    );

    const forwardedRequest = next.mock.calls[0][0] as HttpRequest<unknown>;

    expect(forwardedRequest.headers.has('Authorization')).toBe(false);
    expect(forwardedRequest.withCredentials).toBe(true);
  });

  it('refreshes the token and retries protected requests after a 401 response', async () => {
    tokenStorage.getToken.mockReturnValue('stale-token');
    auth.refreshToken.mockReturnValue(of({ token: 'fresh-token' }));

    let callCount = 0;
    const next = vi.fn((request: HttpRequest<unknown>) => {
      callCount += 1;
      if (callCount === 1) {
        return throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' }));
      }

      return of(new HttpResponse({ status: 200, body: request.headers.get('Authorization') }));
    });

    const response = await firstValueFrom(
      invoke(new HttpRequest('GET', 'http://localhost/api/v1/notifications'), next)
    );

    const retriedRequest = next.mock.calls[1][0] as HttpRequest<unknown>;

    expect(auth.refreshToken).toHaveBeenCalled();
    expect(retriedRequest.headers.get('Authorization')).toBe('Bearer fresh-token');
    expect((response as HttpResponse<string>).body).toBe('Bearer fresh-token');
  });

  it('clears auth state and redirects to login when token refresh fails', async () => {
    tokenStorage.getToken.mockReturnValue('stale-token');
    auth.refreshToken.mockReturnValue(throwError(() => new Error('refresh failed')));

    const next = vi.fn(() =>
      throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' }))
    );

    await expect(
      firstValueFrom(invoke(new HttpRequest('GET', 'http://localhost/api/v1/notifications'), next))
    ).rejects.toThrow('refresh failed');

    expect(tokenStorage.clear).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
