import { Component, inject } from '@angular/core';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { NotificationService } from '../../../core/services/notification';
import { NotificationsBase } from '../../../shared/notifications-base/notifications-base';

@Component({
  selector: 'app-candidate-notifications',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe],
  templateUrl: './notifications.html',
  styleUrl: './notifications.scss',
})
export class Notifications extends NotificationsBase {
  constructor() {
    super(inject(NotificationService));
    this.pageSubtitle = 'Stay updated on your applications and interviews';
  }
}