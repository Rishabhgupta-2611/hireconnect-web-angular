import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { Auth } from './auth';
import { Api } from './api';
import { TokenStorage } from './token-storage';
import { LoginResponse, UserRole } from '../models/auth.model';

describe('Auth', () => {
  let service: Auth;
  let api: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
  };
  let tokenStorage: {
    saveToken: ReturnType<typeof vi.fn>;
    saveUser: ReturnType<typeof vi.fn>;
    clear: ReturnType<typeof vi.fn>;
    getRole: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    api = {
      get: vi.fn(),
      post: vi.fn()
    };

    tokenStorage = {
      saveToken: vi.fn(),
      saveUser: vi.fn(),
      clear: vi.fn(),
      getRole: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        Auth,
        { provide: Api, useValue: api },
        { provide: TokenStorage, useValue: tokenStorage }
      ]
    });

    service = TestBed.inject(Auth);
  });

  it('logs in and persists the returned auth state', async () => {
    const credentials = { email: 'user@example.com', password: 'secret123' };
    const response: LoginResponse = {
      token: 'access-token',
      refreshToken: 'refresh-token',
      userId: 'user-1',
      role: UserRole.CANDIDATE,
      email: 'user@example.com'
    };

    api.post.mockReturnValue(of(response));

    await firstValueFrom(service.login(credentials));

    expect(api.post).toHaveBeenCalledWith('/auth/login', credentials);
    expect(tokenStorage.saveToken).toHaveBeenCalledWith('access-token');
    expect(tokenStorage.saveUser).toHaveBeenCalledWith(UserRole.CANDIDATE, 'user@example.com', 'user-1');
  });

  it('registers and persists the returned auth state', async () => {
    const payload = {
      fullName: 'Test User',
      email: 'user@example.com',
      mobile: '9876543210',
      password: 'secret123',
      role: 'RECRUITER'
    };

    api.post.mockReturnValue(of({
      token: 'new-token',
      userId: 'user-2',
      role: UserRole.RECRUITER,
      email: 'user@example.com'
    }));

    await firstValueFrom(service.register(payload));

    expect(api.post).toHaveBeenCalledWith('/auth/register', payload);
    expect(tokenStorage.saveToken).toHaveBeenCalledWith('new-token');
    expect(tokenStorage.saveUser).toHaveBeenCalledWith(UserRole.RECRUITER, 'user@example.com', 'user-2');
  });

  it('clears stored auth state on logout', async () => {
    api.post.mockReturnValue(of({ success: true }));

    await firstValueFrom(service.logout());

    expect(api.post).toHaveBeenCalledWith('/auth/logout', {});
    expect(tokenStorage.clear).toHaveBeenCalled();
  });

  it('refreshes the token and updates stored user details when provided', async () => {
    api.post.mockReturnValue(of({
      token: 'refreshed-token',
      userId: 'user-3',
      role: UserRole.ADMIN,
      email: 'admin@example.com'
    }));

    await firstValueFrom(service.refreshToken());

    expect(api.post).toHaveBeenCalledWith('/auth/refresh', {});
    expect(tokenStorage.saveToken).toHaveBeenCalledWith('refreshed-token');
    expect(tokenStorage.saveUser).toHaveBeenCalledWith(UserRole.ADMIN, 'admin@example.com', 'user-3');
  });

  it('stores lightweight user state when validating the current session', async () => {
    api.get.mockReturnValue(of({
      userId: 'user-4',
      role: UserRole.CANDIDATE,
      email: 'candidate@example.com'
    }));

    await firstValueFrom(service.validateToken());

    expect(api.get).toHaveBeenCalledWith('/auth/validate');
    expect(tokenStorage.saveUser).toHaveBeenCalledWith(UserRole.CANDIDATE, 'candidate@example.com', 'user-4');
  });

  it('derives login state from the stored role', () => {
    tokenStorage.getRole.mockReturnValueOnce('ADMIN');
    expect(service.isLoggedIn()).toBe(true);

    tokenStorage.getRole.mockReturnValueOnce(null);
    expect(service.isLoggedIn()).toBe(false);
  });

  it('exposes the stored role as the current user role', () => {
    tokenStorage.getRole.mockReturnValue('RECRUITER');

    expect(service.getCurrentUserRole()).toBe('RECRUITER');
  });
});
