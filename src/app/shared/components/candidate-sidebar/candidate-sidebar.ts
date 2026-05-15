import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { NotificationService } from '../../../core/services/notification';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-candidate-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf],
  templateUrl: './candidate-sidebar.html',
  styleUrl: './candidate-sidebar.scss',
})
export class CandidateSidebar implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private sub?: Subscription;
  unreadCount = 0;

  ngOnInit(): void {
    this.notificationService.refreshUnreadCount();
    this.sub = this.notificationService.unreadCount$.subscribe(
      (count) => this.unreadCount = count
    );
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
