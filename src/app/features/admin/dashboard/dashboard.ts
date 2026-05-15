import { Component, inject, OnInit } from '@angular/core';
import { NgIf, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../../core/services/analytics';
import { NotificationService } from '../../../core/services/notification';
import { AnalyticsSummary } from '../../../core/models/analytics.model';
import { AdminUsers } from '../../../core/services/admin-users';
import { Job } from '../../../core/services/job';
import { SubscriptionService } from '../../../core/services/subscription';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, RouterLink, DecimalPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private analyticsService = inject(AnalyticsService);
  private notificationService = inject(NotificationService);
  private adminUsers = inject(AdminUsers);
  private jobService = inject(Job);
  private subscriptionService = inject(SubscriptionService);

  summary: AnalyticsSummary | null = null;
  
  // Custom metrics
  totalUsers = 0;
  candidatesCount = 0;
  recruitersCount = 0;
  
  totalJobs = 0;
  openJobs = 0;
  closedJobs = 0;
  pausedJobs = 0;

  activeSubscriptions = 0;
  totalRevenue = 0;

  unreadNotifications = 0;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;

    forkJoin({
      analytics: this.analyticsService.getPlatformSummary(),
      notifications: this.notificationService.getUnreadCount(),
      users: this.adminUsers.getAllUsers(),
      jobs: this.jobService.getJobs({}),
      subscriptions: this.subscriptionService.getAllSubscriptions(),
      invoices: this.subscriptionService.getAllInvoices()
    }).subscribe({
      next: (res) => {
        this.summary = res.analytics;
        this.unreadNotifications = res.notifications;

        // User metrics
        this.totalUsers = res.users.length;
        this.candidatesCount = res.users.filter(u => u.role === 'CANDIDATE').length;
        this.recruitersCount = res.users.filter(u => u.role === 'RECRUITER').length;

        // Job metrics
        this.totalJobs = res.jobs.totalElements;
        this.openJobs = res.jobs.content.filter((j: any) => j.status === 'OPEN').length;
        this.closedJobs = res.jobs.content.filter((j: any) => j.status === 'CLOSED').length;
        this.pausedJobs = res.jobs.content.filter((j: any) => j.status === 'PAUSED').length;

        // Financial metrics
        this.activeSubscriptions = res.subscriptions.filter(s => s.status === 'ACTIVE').length;
        this.totalRevenue = res.invoices
          .filter(i => i.paymentStatus === 'COMPLETED')
          .reduce((sum, i) => sum + i.amount, 0);

        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load comprehensive dashboard data.';
        this.isLoading = false;
      }
    });
  }
}
