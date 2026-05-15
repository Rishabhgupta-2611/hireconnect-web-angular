import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { roleGuard } from './role-guard';
import { Auth } from '../services/auth';

describe('roleGuard', () => {
  let auth: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    getCurrentUserRole: ReturnType<typeof vi.fn>;
  };
  let router: { createUrlTree: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    auth = {
      isLoggedIn: vi.fn(),
      getCurrentUserRole: vi.fn()
    };

    router = {
      createUrlTree: vi.fn(() => ({ redirected: true } as never))
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: auth },
        { provide: Router, useValue: router }
      ]
    });
  });

  it('allows navigation when the user has one of the required roles', () => {
    auth.isLoggedIn.mockReturnValue(true);
    auth.getCurrentUserRole.mockReturnValue('ADMIN');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard({ data: { roles: ['ADMIN', 'RECRUITER'] } } as never, {} as never)
    );

    expect(result).toBe(true);
    expect(router.createUrlTree).not.toHaveBeenCalled();
  });

  it('redirects users without a matching role', () => {
    auth.isLoggedIn.mockReturnValue(true);
    auth.getCurrentUserRole.mockReturnValue('CANDIDATE');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard({ data: { roles: ['ADMIN'] } } as never, {} as never)
    );

    expect(result).toEqual({ redirected: true });
    expect(router.createUrlTree).toHaveBeenCalledWith(['/']);
  });
});
