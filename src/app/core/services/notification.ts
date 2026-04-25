import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { NotificationResponse } from '../models/candidate.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private api = inject(Api);

  getMyNotifications(): Observable<NotificationResponse[]> {
    return this.api.get<NotificationResponse[]>('/notifications/me');
  }

  markAsRead(id: string): Observable<NotificationResponse> {
    return this.api.patch<NotificationResponse>(`/notifications/${id}/read`, {});
  }

  getUnreadCount(): Observable<number> {
    return this.api.get<number>('/notifications/me/unread-count');
  }
}
