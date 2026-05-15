import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Auth } from '../../../core/services/auth';
import { Register } from './register';

describe('Register', () => {
  let auth: {
    register: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    auth = {
      register: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([]), { provide: Auth, useValue: auth }]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('validates the registration form before submitting', () => {
    const fixture = TestBed.createComponent(Register);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.registerForm.setValue({
      fullName: '',
      email: 'invalid',
      mobile: '12345',
      password: 'short',
      role: ''
    });

    component.onSubmit();

    expect(component.submitted).toBe(true);
    expect(component.registerForm.invalid).toBe(true);
    expect(component.registerForm.get('email')?.hasError('email')).toBe(true);
    expect(component.registerForm.get('mobile')?.hasError('pattern')).toBe(true);
    expect(component.registerForm.get('password')?.hasError('minlength')).toBe(true);
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('shows success feedback and redirects to login after a successful registration', () => {
    vi.useFakeTimers();
    auth.register.mockReturnValue(of({}));

    const fixture = TestBed.createComponent(Register);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.registerForm.setValue({
      fullName: 'Test User',
      email: 'user@example.com',
      mobile: '9876543210',
      password: 'password123',
      role: 'CANDIDATE'
    });

    component.onSubmit();

    expect(auth.register).toHaveBeenCalledWith({
      fullName: 'Test User',
      email: 'user@example.com',
      mobile: '9876543210',
      password: 'password123',
      role: 'CANDIDATE'
    });
    expect(component.successMessage).toContain('Registration successful');
    expect(component.errorMessage).toBe('');

    vi.advanceTimersByTime(2000);

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('surfaces validation-map errors from the backend', () => {
    auth.register.mockReturnValue(
      throwError(() => ({
        error: {
          email: 'Enter a valid email address',
          mobile: 'Enter a valid mobile number'
        }
      }))
    );

    const fixture = TestBed.createComponent(Register);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.registerForm.setValue({
      fullName: 'Test User',
      email: 'user@example.com',
      mobile: '9876543210',
      password: 'password123',
      role: 'RECRUITER'
    });

    component.onSubmit();

    expect(component.errorMessage).toContain('Enter a valid email address');
    expect(component.errorMessage).toContain('Enter a valid mobile number');
    expect(component.isSubmitting).toBe(false);
  });
});
