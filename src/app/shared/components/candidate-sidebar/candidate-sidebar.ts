import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { NotificationService } from '../../../core/services/notification';

@Component({
  selector: 'app-candidate-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf],
  templateUrl: './candidate-sidebar.html',
  styleUrl: './candidate-sidebar.scss',
})
export class CandidateSidebar implements OnInit {
  private notificationService = inject(NotificationService);
  unreadCount = 0;

  ngOnInit(): void {
    this.notificationService.getUnreadCount().subscribe({
      next: (count) => this.unreadCount = count,
      error: () => {}
    });
  }
}
