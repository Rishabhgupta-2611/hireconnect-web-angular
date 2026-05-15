import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Api } from './api';
import {
  NotificationResponse,
  NotificationRequest,
  NotificationStatusUpdateRequest,
  EmailRequest,
  EmailDeliveryResponse,
} from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private api = inject(Api);

  /** Shared reactive unread count — all sidebars & navbar subscribe to this */
  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  // ── User endpoints ────────────────────────────────────────────────────────

  getMyNotifications(): Observable<NotificationResponse[]> {
    return this.api.get<NotificationResponse[]>('/notifications/me');
  }

  getUnreadCount(): Observable<number> {
    return this.api.get<number>('/notifications/me/unread-count');
  }

  /** Fetches the server count and broadcasts it via unreadCount$ */
  refreshUnreadCount(): void {
    this.getUnreadCount().subscribe({
      next: (count) => this.unreadCountSubject.next(count),
      error: () => this.unreadCountSubject.next(0)
    });
  }

  /** Directly set the unread count (used for optimistic updates) */
  setUnreadCount(count: number): void {
    this.unreadCountSubject.next(count);
  }

  getNotificationById(notificationId: string): Observable<NotificationResponse> {
    return this.api.get<NotificationResponse>(`/notifications/${notificationId}`);
  }

  markAsRead(notificationId: string): Observable<NotificationResponse> {
    return this.api.patch<NotificationResponse>(`/notifications/${notificationId}/read`, {}).pipe(
      tap(() => this.refreshUnreadCount())
    );
  }

  markAllAsRead(): Observable<void> {
    return this.api.patch<void>('/notifications/read-all', {}).pipe(
      tap(() => this.unreadCountSubject.next(0))
    );
  }

  deleteNotification(notificationId: string): Observable<void> {
    return this.api.delete<void>(`/notifications/${notificationId}`).pipe(
      tap(() => this.refreshUnreadCount())
    );
  }

  // ── Admin endpoints ───────────────────────────────────────────────────────

  createNotification(request: NotificationRequest): Observable<NotificationResponse> {
    return this.api.post<NotificationResponse>('/notifications', request);
  }

  getNotificationsByUser(userId: string): Observable<NotificationResponse[]> {
    return this.api.get<NotificationResponse[]>(`/notifications/user/${userId}`);
  }

  updateStatus(
    notificationId: string,
    request: NotificationStatusUpdateRequest
  ): Observable<NotificationResponse> {
    return this.api.patch<NotificationResponse>(
      `/notifications/${notificationId}/status`,
      request
    );
  }

  retryNotification(notificationId: string): Observable<NotificationResponse> {
    return this.api.post<NotificationResponse>(
      `/notifications/${notificationId}/retry`,
      {}
    );
  }

  // ── Email endpoint ────────────────────────────────────────────────────────

  sendEmail(request: EmailRequest): Observable<EmailDeliveryResponse> {
    return this.api.post<EmailDeliveryResponse>('/notifications/email', request);
  }
}