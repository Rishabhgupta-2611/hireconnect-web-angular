import { Component, inject, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../../core/services/analytics';
import { AnalyticsSummary } from '../../../core/models/recruiter.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private analyticsService = inject(AnalyticsService);

  summary: AnalyticsSummary | null = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.analyticsService.getRecruiterSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load dashboard metrics.';
        this.isLoading = false;
      }
    });
  }
}
