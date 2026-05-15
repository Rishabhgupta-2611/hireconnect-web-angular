import { Directive, OnInit, OnDestroy, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification';
import { NotificationResponse, NotificationStatus, NotificationChannel } from '../../core/models/notification.model';
import { Subscription } from 'rxjs';

@Directive()
export class NotificationsBase implements OnInit, OnDestroy {
  protected notificationService: NotificationService;
  private unreadSub?: Subscription;

  notifications: NotificationResponse[] = [];
  unreadCount = 0;
  isLoading = true;
  errorMessage = '';
  pageSubtitle = '';

  constructor(svc: NotificationService) {
    this.notificationService = svc;
  }

  ngOnInit(): void {
    this.loadNotifications();
    this.notificationService.refreshUnreadCount();
    this.unreadSub = this.notificationService.unreadCount$.subscribe(
      (count) => this.unreadCount = count
    );
  }

  ngOnDestroy(): void {
    this.unreadSub?.unsubscribe();
  }

  loadNotifications(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.notificationService.getMyNotifications().subscribe({
      next: (data) => { this.notifications = data; this.isLoading = false; },
      error: (err) => {
        if (err.status === 401) {
          this.errorMessage = 'Session expired. Please log in again.';
        } else if (err.status === 403) {
          this.errorMessage = 'You do not have permission to view notifications.';
        } else {
          this.errorMessage = 'Failed to load notifications.';
        }
        this.isLoading = false;
      }
    });
  }

  markAsRead(notificationId: string): void {
    this.notificationService.markAsRead(notificationId).subscribe({
      next: () => { this.loadNotifications(); },
      error: (err) => console.error('Failed to mark as read', err)
    });
  }

  markAllAsRead(): void {
    if (this.unreadCount === 0) return;
    this.notificationService.markAllAsRead().subscribe({
      next: () => { this.loadNotifications(); },
      error: (err) => console.error('Failed to mark all as read', err)
    });
  }

  deleteNotification(notificationId: string): void {
    this.notificationService.deleteNotification(notificationId).subscribe({
      next: () => { this.loadNotifications(); },
      error: (err) => console.error('Failed to delete notification', err)
    });
  }

  isRead(notification: NotificationResponse): boolean {
    return !!notification.readAt;
  }

  getStatusBadgeClass(status: NotificationStatus): string {
    switch (status) {
      case NotificationStatus.DELIVERED: return 'bg-success';
      case NotificationStatus.PENDING:   return 'bg-warning';
      case NotificationStatus.FAILED:    return 'bg-danger';
      case NotificationStatus.SKIPPED:   return 'bg-secondary';
      default:                           return 'bg-secondary';
    }
  }

  getChannelBadgeClass(channel: NotificationChannel): string {
    switch (channel) {
      case NotificationChannel.IN_APP: return 'bg-info';
      case NotificationChannel.EMAIL:  return 'bg-primary';
      default:                         return 'bg-secondary';
    }
  }

  getTypeIcon(type: string): string {
    if (type.startsWith('APPLICATION_')) return 'bi-file-earmark-text';
    if (type.startsWith('INTERVIEW_'))   return 'bi-calendar-event';
    if (type === 'JOB_ALERT')            return 'bi-briefcase';
    return 'bi-bell';
  }

  getTypeStyle(type: string): Record<string, string> {
    if (type.startsWith('APPLICATION_')) return { background: '#dbeafe', color: '#1d4ed8' };
    if (type.startsWith('INTERVIEW_'))   return { background: '#d1fae5', color: '#065f46' };
    if (type === 'JOB_ALERT')            return { background: '#fef3c7', color: '#92400e' };
    return { background: '#ede9fe', color: '#4f46e5' };
  }
}