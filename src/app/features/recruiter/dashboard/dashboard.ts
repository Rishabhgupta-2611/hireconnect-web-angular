import { Component, inject, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../../core/services/analytics';
import { NotificationService } from '../../../core/services/notification';
import { AnalyticsSummary } from '../../../core/models/analytics.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private analyticsService = inject(AnalyticsService);
  private notificationService = inject(NotificationService);

  summary: AnalyticsSummary | null = null;
  unreadNotifications = 0;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    let loaded = 0;
    const checkLoaded = () => {
      loaded++;
      if (loaded === 2) this.isLoading = false;
    };

    this.analyticsService.getRecruiterSummary().subscribe({
      next: (data) => {
        this.summary = data;
        checkLoaded();
      },
      error: () => {
        this.errorMessage = 'Failed to load dashboard metrics.';
        checkLoaded();
      }
    });

    this.notificationService.getUnreadCount().subscribe({
      next: (count) => {
        this.unreadNotifications = count;
        checkLoaded();
      },
      error: () => checkLoaded()
    });
  }
}
