import { Component, inject, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { NotificationService } from '../../../core/services/notification';
import { TokenStorage } from '../../../core/services/token-storage';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar implements OnInit, OnDestroy {
  @Output() menuToggle = new EventEmitter<void>();

  auth = inject(Auth);
  router = inject(Router);
  notificationService = inject(NotificationService);
  private tokenStorage = inject(TokenStorage);
  private sub?: Subscription;

  unreadCount = 0;

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.notificationService.refreshUnreadCount();
      this.sub = this.notificationService.unreadCount$.subscribe(
        (count) => this.unreadCount = count
      );
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  /** Role-aware dashboard route */
  getDashboardRoute(): string {
    const role = this.tokenStorage.getRole();
    if (role === 'CANDIDATE') return '/candidate/dashboard';
    if (role === 'RECRUITER') return '/recruiter/dashboard';
    if (role === 'ADMIN') return '/admin/dashboard';
    return '/';
  }

  /** Role-aware notification route */
  getNotificationsRoute(): string {
    const role = this.tokenStorage.getRole();
    if (role === 'CANDIDATE') return '/candidate/notifications';
    if (role === 'RECRUITER') return '/recruiter/notifications';
    if (role === 'ADMIN') return '/admin/notifications';
    return '/';
  }

  onMenuToggle(): void {
    this.menuToggle.emit();
  }

  logout() {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        localStorage.clear();
        this.router.navigate(['/login']);
      }
    });
  }
}
