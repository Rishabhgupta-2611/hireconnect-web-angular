import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../../../core/services/analytics';
import { AnalyticsSummary, JobAnalyticsResponse, AnalyticsFilterRequest } from '../../../core/models/analytics.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss',
})
export class Analytics implements OnInit {
  private analyticsService = inject(AnalyticsService);

  summary: AnalyticsSummary | null = null;
  jobAnalytics: JobAnalyticsResponse[] = [];
  isLoading = true;
  errorMessage = '';

  // Date filter properties
  dateFilter: AnalyticsFilterRequest = {};
  showFilters = false;

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.analyticsService.getRecruiterSummary(this.dateFilter).subscribe({
      next: (data) => {
        this.summary = data;
        this.loadJobAnalytics();
      },
      error: (err) => {
        this.errorMessage = this.getErrorMessage(err);
        this.isLoading = false;
      }
    });
  }

  loadJobAnalytics(): void {
    this.analyticsService.getRecruiterJobsList(this.dateFilter).subscribe({
      next: (data) => {
        this.jobAnalytics = data;
        this.isLoading = false;
      },
      error: () => {
        this.jobAnalytics = [];
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    this.loadAnalytics();
  }

  clearFilters(): void {
    this.dateFilter = {};
    this.loadAnalytics();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  onFromDateChange(event: any): void {
    this.dateFilter.from = event.target.value;
  }

  onToDateChange(event: any): void {
    this.dateFilter.to = event.target.value;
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
      return 'You do not have permission to view this analytics data.';
    }
    if (err.status === 401) {
      return 'Your session has expired. Please log in again.';
    }
    return 'Failed to load analytics data. Please try again later.';
  }
}
