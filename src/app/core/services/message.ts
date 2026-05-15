import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { MessageResponse, MessageRequest } from '../models/message.model';

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private api = inject(Api);

  sendMessage(request: MessageRequest): Observable<MessageResponse> {
    return this.api.post<MessageResponse>('/notifications/messages', request);
  }

  getMyMessages(): Observable<MessageResponse[]> {
    return this.api.get<MessageResponse[]>('/notifications/messages/me');
  }

  getConversation(userId: string): Observable<MessageResponse[]> {
    return this.api.get<MessageResponse[]>(`/notifications/messages/conversation/${userId}`);
  }

  markAsRead(messageId: number): Observable<void> {
    return this.api.patch<void>(`/notifications/messages/${messageId}/read`, {});
  }
}
