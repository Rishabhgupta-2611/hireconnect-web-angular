import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { ApplicationRequest, ApplicationResponse, ApplicationStatus, StatusUpdateRequest } from '../models/application.model';

@Injectable({ providedIn: 'root' })
export class Application {
  private api = inject(Api);

  submitApplication(data: ApplicationRequest): Observable<ApplicationResponse> {
    return this.api.post<ApplicationResponse>('/applications', data);
  }

  getMyApplications(): Observable<ApplicationResponse[]> {
    return this.api.get<ApplicationResponse[]>('/applications/candidate/me');
  }

  getApplicationById(id: string): Observable<ApplicationResponse> {
    return this.api.get<ApplicationResponse>(`/applications/${id}`);
  }

  withdrawApplication(id: string): Observable<ApplicationResponse> {
    return this.api.put<ApplicationResponse>(`/applications/${id}/withdraw`, {});
  }

  getApplicationsByJob(jobId: number): Observable<ApplicationResponse[]> {
    return this.api.get<ApplicationResponse[]>(`/applications/job/${jobId}`);
  }

  getApplicationsByJobAndStatus(jobId: number, status: ApplicationStatus): Observable<ApplicationResponse[]> {
    return this.api.get<ApplicationResponse[]>(`/applications/job/${jobId}`, {
      params: { status }
    });
  }

  updateApplicationStatus(id: string, status: ApplicationStatus): Observable<ApplicationResponse> {
    const payload: StatusUpdateRequest = { status };
    return this.api.patch<ApplicationResponse>(`/applications/${id}/status`, payload);
  }

  getMyRecruiterApplications(): Observable<ApplicationResponse[]> {
    return this.api.get<ApplicationResponse[]>('/applications/recruiter/me');
  }

  getMyRecruiterApplicationsByStatus(status: ApplicationStatus): Observable<ApplicationResponse[]> {
    return this.api.get<ApplicationResponse[]>('/applications/recruiter/me', {
      params: { status }
    });
  }

  // Admin methods
  getAllApplications(): Observable<ApplicationResponse[]> {
    return this.api.get<ApplicationResponse[]>('/applications');
  }

  getApplicationsByCandidate(candidateId: string): Observable<ApplicationResponse[]> {
    return this.api.get<ApplicationResponse[]>(`/applications/candidate/${candidateId}`);
  }

  getApplicationsByStatus(status: ApplicationStatus): Observable<ApplicationResponse[]> {
    return this.api.get<ApplicationResponse[]>(`/applications/status/${status}`);
  }

  countByJob(jobId: number): Observable<number> {
    return this.api.get<number>(`/applications/job/${jobId}/count`);
  }
}
