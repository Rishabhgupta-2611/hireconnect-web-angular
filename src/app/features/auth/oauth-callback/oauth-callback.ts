import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './oauth-callback.html',
  styleUrl: './oauth-callback.scss'
})
export class OauthCallback implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(Auth);

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['login'] === 'success') {
        this.authService.validateToken().subscribe({
          next: (user) => {
            if (user && user.role) {
              const role = user.role.toLowerCase();
              alert('Login successful!');
              if (role === 'admin') {
                this.router.navigate(['/admin/dashboard']);
              } else if (role === 'recruiter') {
                this.router.navigate(['/recruiter/dashboard']);
              } else {
                this.router.navigate(['/candidate/dashboard']);
              }
            } else {
              this.router.navigate(['/login']);
            }
          },
          error: (err) => {
            console.error('OAuth validation failed', err);
            alert('OAuth Login failed during validation.');
            this.router.navigate(['/login']);
          }
        });
      } else {
        alert('OAuth Login failed.');
        this.router.navigate(['/login']);
      }
    });
  }
}
