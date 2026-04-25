import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { NotificationService } from '../../../core/services/notification';
import { NotificationResponse } from '../../../core/models/candidate.model';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe],
  templateUrl: './notifications.html'
})
export class Notifications implements OnInit {
  private notificationService = inject(NotificationService);

  notifications: NotificationResponse[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.notificationService.getMyNotifications().subscribe({
      next: (data) => {
        this.notifications = data;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load notifications.';
        this.isLoading = false;
      }
    });
  }

  markAsRead(id: string): void {
    this.notificationService.markAsRead(id).subscribe({
      next: () => this.loadNotifications(),
      error: (err) => console.error('Failed to mark as read', err)
    });
  }

  isRead(readAt?: string | null): boolean {
    return !!readAt;
  }
}
