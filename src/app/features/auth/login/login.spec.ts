import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Auth } from '../../../core/services/auth';
import { UserRole } from '../../../core/models/auth.model';
import { Login } from './login';

describe('Login', () => {
  let auth: {
    login: ReturnType<typeof vi.fn>;
    getCurrentUserRole: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    auth = {
      login: vi.fn(),
      getCurrentUserRole: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), { provide: Auth, useValue: auth }]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('validates the form before submitting', () => {
    const fixture = TestBed.createComponent(Login);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.onSubmit();

    expect(component.submitted).toBe(true);
    expect(component.loginForm.invalid).toBe(true);
    expect(component.loginForm.get('email')?.touched).toBe(true);
    expect(component.loginForm.get('password')?.touched).toBe(true);
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('navigates candidates to their dashboard after login', () => {
    auth.login.mockReturnValue(
      of({
        role: UserRole.CANDIDATE,
        email: 'candidate@example.com',
        userId: 'candidate-1',
        token: 'token'
      })
    );

    const fixture = TestBed.createComponent(Login);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.loginForm.setValue({
      email: 'candidate@example.com',
      password: 'password123'
    });

    component.onSubmit();

    expect(auth.login).toHaveBeenCalledWith({
      email: 'candidate@example.com',
      password: 'password123'
    });
    expect(router.navigate).toHaveBeenCalledWith(['/candidate/dashboard']);
    expect(component.isSubmitting).toBe(false);
    expect(component.errorMessage).toBe('');
  });

  it('falls back to the stored role when the login response omits one', () => {
    auth.login.mockReturnValue(of({ token: 'token' }));
    auth.getCurrentUserRole.mockReturnValue(UserRole.RECRUITER);

    const fixture = TestBed.createComponent(Login);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.loginForm.setValue({
      email: 'recruiter@example.com',
      password: 'password123'
    });

    component.onSubmit();

    expect(router.navigate).toHaveBeenCalledWith(['/recruiter/dashboard']);
  });

  it('shows the backend error message when login fails', () => {
    auth.login.mockReturnValue(
      throwError(() => ({ error: { message: 'Invalid credentials' } }))
    );

    const fixture = TestBed.createComponent(Login);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.loginForm.setValue({
      email: 'candidate@example.com',
      password: 'password123'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Invalid credentials');
    expect(component.isSubmitting).toBe(false);
  });
});
