import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { 
  AnalyticsSummary, 
  JobAnalyticsResponse, 
  AnalyticsFilterRequest 
} from '../models/analytics.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private api = inject(Api);

  getRecruiterSummary(filter?: AnalyticsFilterRequest): Observable<AnalyticsSummary> {
    const params: Record<string, string> = {};
    if (filter?.from) params['from'] = filter.from;
    if (filter?.to) params['to'] = filter.to;
    return this.api.get<AnalyticsSummary>('/analytics/recruiter/me', { params });
  }

  getRecruiterSummaryById(recruiterId: string, filter?: AnalyticsFilterRequest): Observable<AnalyticsSummary> {
    const params: Record<string, string> = {};
    if (filter?.from) params['from'] = filter.from;
    if (filter?.to) params['to'] = filter.to;
    return this.api.get<AnalyticsSummary>(`/analytics/recruiter/${recruiterId}`, { params });
  }

  getRecruiterJobsList(filter?: AnalyticsFilterRequest): Observable<JobAnalyticsResponse[]> {
    const params: Record<string, string> = {};
    if (filter?.from) params['from'] = filter.from;
    if (filter?.to) params['to'] = filter.to;
    return this.api.get<JobAnalyticsResponse[]>('/analytics/recruiter/me/jobs', { params });
  }

  getPlatformSummary(): Observable<AnalyticsSummary> {
    return this.api.get<AnalyticsSummary>('/analytics/admin');
  }

  getJobAnalytics(jobId: number, filter?: AnalyticsFilterRequest): Observable<JobAnalyticsResponse> {
    const params: Record<string, string> = {};
    if (filter?.from) params['from'] = filter.from;
    if (filter?.to) params['to'] = filter.to;
    return this.api.get<JobAnalyticsResponse>(`/analytics/jobs/${jobId}`, { params });
  }
}
