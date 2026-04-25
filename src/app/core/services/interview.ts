import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import {
  FeedbackUpdateRequest,
  InterviewRequest,
  InterviewResponse,
  InterviewStatus,
  RescheduleRequest,
  StatusUpdateRequest
} from '../models/interview.model';

@Injectable({ providedIn: 'root' })
export class Interview {
  private api = inject(Api);

  getMyInterviews(): Observable<InterviewResponse[]> {
    return this.api.get<InterviewResponse[]>('/interviews/candidate/me');
  }

  confirmInterview(id: string): Observable<InterviewResponse> {
    return this.api.put<InterviewResponse>(`/interviews/${id}/confirm`, {});
  }

  rescheduleInterview(id: string, newScheduledAt: string): Observable<InterviewResponse> {
    const payload: RescheduleRequest = { newScheduledAt };
    return this.api.patch<InterviewResponse>(`/interviews/${id}/reschedule`, payload);
  }

  cancelInterview(id: string): Observable<InterviewResponse> {
    return this.api.patch<InterviewResponse>(`/interviews/${id}/cancel`, {});
  }

  getMyRecruiterInterviews(): Observable<InterviewResponse[]> {
    return this.api.get<InterviewResponse[]>('/interviews/recruiter/me');
  }

  scheduleInterview(data: InterviewRequest): Observable<InterviewResponse> {
    return this.api.post<InterviewResponse>('/interviews', data);
  }

  updateInterviewStatus(id: string, status: InterviewStatus): Observable<InterviewResponse> {
    const payload: StatusUpdateRequest = { status };
    return this.api.patch<InterviewResponse>(`/interviews/${id}/status`, payload);
  }

  updateFeedback(id: string, feedback: string): Observable<InterviewResponse> {
    const payload: FeedbackUpdateRequest = { feedback };
    return this.api.patch<InterviewResponse>(`/interviews/${id}/feedback`, payload);
  }
}
