import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { AnalyticsSummary, JobAnalyticsResponse } from '../models/recruiter.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private api = inject(Api);

  getRecruiterSummary(): Observable<AnalyticsSummary> {
    return this.api.get<AnalyticsSummary>('/analytics/recruiter/me');
  }

  getRecruiterSummaryById(recruiterId: string, filter?: { from?: string; to?: string }): Observable<AnalyticsSummary> {
    const params: Record<string, string> = {};
    if (filter?.from) params['from'] = filter.from;
    if (filter?.to) params['to'] = filter.to;
    return this.api.get<AnalyticsSummary>(`/analytics/recruiter/${recruiterId}`, { params });
  }

  getPlatformSummary(): Observable<AnalyticsSummary> {
    return this.api.get<AnalyticsSummary>('/analytics/admin');
  }

  getJobAnalytics(jobId: number, filter?: { from?: string; to?: string }): Observable<JobAnalyticsResponse> {
    const params: Record<string, string> = {};
    if (filter?.from) params['from'] = filter.from;
    if (filter?.to) params['to'] = filter.to;
    return this.api.get<JobAnalyticsResponse>(`/analytics/jobs/${jobId}`, { params });
  }
}
