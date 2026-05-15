import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { AnalyticsService } from '../../../core/services/analytics';
import { AnalyticsSummary } from '../../../core/models/analytics.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [NgIf, NgFor],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss',
})
export class Analytics implements OnInit {
  private analyticsService = inject(AnalyticsService);

  summary: AnalyticsSummary | null = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.analyticsService.getPlatformSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = this.getErrorMessage(err);
        this.isLoading = false;
      }
    });
  }

  get topCategoriesEntries(): [string, number][] {
    if (!this.summary?.topJobCategories) return [];
    return Object.entries(this.summary.topJobCategories);
  }

  private getErrorMessage(err: any): string {
    if (err.status === 503) {
      return 'Analytics service is temporarily unavailable. Please ensure all backend services are running.';
    }
    if (err.status === 403) {
      return 'You do not have permission to view platform analytics.';
    }
    if (err.status === 401) {
      return 'Your session has expired. Please log in again.';
    }
    return 'Failed to load platform analytics. Please try again later.';
  }
}
