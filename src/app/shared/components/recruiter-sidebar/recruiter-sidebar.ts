import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { NotificationService } from '../../../core/services/notification';

@Component({
  selector: 'app-recruiter-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf],
  templateUrl: './recruiter-sidebar.html',
  styleUrl: './recruiter-sidebar.scss',
})
export class RecruiterSidebar implements OnInit {
  private notificationService = inject(NotificationService);
  unreadCount = 0;

  ngOnInit(): void {
    this.notificationService.getUnreadCount().subscribe({
      next: (count) => this.unreadCount = count,
      error: () => {}
    });
  }
}
