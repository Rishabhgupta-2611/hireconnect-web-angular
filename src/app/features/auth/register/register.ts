import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, NgIf],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);

  registerForm: FormGroup = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    mobile: ['', [Validators.required, Validators.pattern('^[6-9]\\d{9}$')]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role: ['CANDIDATE', Validators.required]
  });

  submitted: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  isSubmitting: boolean = false;

  onSubmit() {
    this.submitted = true;
    // Mark all controls as touched so validation messages appear
    Object.values(this.registerForm.controls).forEach(control => control.markAsTouched());
    if (this.registerForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.auth.register(this.registerForm.value).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.successMessage = 'Registration successful! Redirecting to login...';
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.error && typeof err.error === 'object' && !err.error.message) {
          // Validation map from Spring Boot (e.g. {"email": "Enter a valid email address"})
          this.errorMessage = Object.values(err.error).join(', ');
        } else {
          this.errorMessage = err.error?.message || 'Registration failed. Please try again.';
        }
      }
    });
  }
}
