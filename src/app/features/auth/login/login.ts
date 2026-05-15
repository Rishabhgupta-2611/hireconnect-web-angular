import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { NgIf } from '@angular/common';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, NgIf],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  submitted: boolean = false;
  errorMessage: string = '';
  isSubmitting: boolean = false;

  onSubmit() {
    this.submitted = true;
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    this.auth.login(this.loginForm.value).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        const role = res.role || this.auth.getCurrentUserRole();
        if (role === 'CANDIDATE') this.router.navigate(['/candidate/dashboard']);
        else if (role === 'RECRUITER') this.router.navigate(['/recruiter/dashboard']);
        else if (role === 'ADMIN') this.router.navigate(['/admin/dashboard']);
        else this.router.navigate(['/']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Login failed. Please check your credentials.';
      }
    });
  }

  loginWithGithub() {
    const oauthUrl = `${environment.apiGatewayUrl}/oauth2/authorization/github`;
    if (window.top) {
      window.top.location.href = oauthUrl;
    } else {
      window.location.href = oauthUrl;
    }
  }
}
