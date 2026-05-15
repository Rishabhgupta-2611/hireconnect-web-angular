import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import {
  FeedbackUpdateRequest,
  InterviewRequest,
  InterviewResponse,
  InterviewStatus,
  RescheduleRequest,
} from '../models/interview.model';

@Injectable({ providedIn: 'root' })
export class Interview {
  private api = inject(Api);

  // ─── Candidate ─────────────────────────────────────────────

  getMyInterviews(): Observable<InterviewResponse[]> {
    return this.api.get<InterviewResponse[]>('/interviews/candidate/me');
  }

  confirmInterview(id: string): Observable<InterviewResponse> {
    return this.api.patch<InterviewResponse>(`/interviews/${id}/confirm`, {});
  }

  rescheduleInterview(id: string, newScheduledAt: string): Observable<InterviewResponse> {
    const payload: RescheduleRequest = { newScheduledAt };
    return this.api.patch<InterviewResponse>(`/interviews/${id}/reschedule`, payload);
  }

  cancelInterview(id: string): Observable<InterviewResponse> {
    return this.api.patch<InterviewResponse>(`/interviews/${id}/cancel`, {});
  }

  // ─── Recruiter ─────────────────────────────────────────────

  getMyRecruiterInterviews(): Observable<InterviewResponse[]> {
    return this.api.get<InterviewResponse[]>('/interviews/recruiter/me');
  }

  scheduleInterview(data: InterviewRequest): Observable<InterviewResponse> {
    return this.api.post<InterviewResponse>('/interviews', data);
  }

  completeInterview(id: string): Observable<InterviewResponse> {
    return this.api.patch<InterviewResponse>(`/interviews/${id}/complete`, {});
  }

  updateFeedback(id: string, feedback: string): Observable<InterviewResponse> {
    const payload: FeedbackUpdateRequest = { feedback };
    return this.api.patch<InterviewResponse>(`/interviews/${id}/feedback`, payload);
  }

  getByApplicationId(applicationId: string): Observable<InterviewResponse[]> {
    return this.api.get<InterviewResponse[]>(`/interviews/application/${applicationId}`);
  }

  // ─── Common ────────────────────────────────────────────────

  getInterviewById(id: string): Observable<InterviewResponse> {
    return this.api.get<InterviewResponse>(`/interviews/${id}`);
  }

  // ─── Admin ─────────────────────────────────────────────────

  getAllAdminInterviews(): Observable<InterviewResponse[]> {
    return this.api.get<InterviewResponse[]>('/interviews/admin/all');
  }

  getByStatus(status: InterviewStatus): Observable<InterviewResponse[]> {
    return this.api.get<InterviewResponse[]>(`/interviews/status/${status}`);
  }

  getByDateRange(start: string, end: string): Observable<InterviewResponse[]> {
    return this.api.get<InterviewResponse[]>('/interviews/range', {
      params: { start, end }
    });
  }
}
