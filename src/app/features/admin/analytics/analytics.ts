import { Component, inject, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { AnalyticsService } from '../../../core/services/analytics';
import { AnalyticsSummary } from '../../../core/models/recruiter.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [NgIf],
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
      error: () => {
        this.errorMessage = 'Failed to load platform analytics.';
        this.isLoading = false;
      }
    });
  }
}
