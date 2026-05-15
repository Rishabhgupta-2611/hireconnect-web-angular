import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { JobResponse, JobStatus, JobRequest, JobSearchRequest, PagedJobResponse } from '../models/job.model';
import { HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class Job {
  private api = inject(Api);

  getJobs(searchRequest: JobSearchRequest = {}): Observable<PagedJobResponse> {
    let params = new HttpParams();
    const supportedKeys: (keyof JobSearchRequest)[] = [
      'title',
      'category',
      'location',
      'type',
      'skill',
      'salaryMin',
      'salaryMax',
      'experienceRequired',
      'status',
      'postedBy',
      'page',
      'size',
      'sortBy',
      'sortDirection'
    ];

    supportedKeys.forEach((key) => {
      const value = searchRequest[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(String(key), String(value));
      }
    });
    return this.api.get<PagedJobResponse>('/jobs', { params });
  }

  getJobById(jobId: number): Observable<JobResponse> {
    return this.api.get<JobResponse>(`/jobs/${jobId}`);
  }

  getMyJobs(status?: JobStatus, page?: number, size?: number): Observable<PagedJobResponse> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    if (page !== undefined && page !== null) {
      params = params.set('page', page.toString());
    }
    if (size !== undefined && size !== null) {
      params = params.set('size', size.toString());
    }
    return this.api.get<PagedJobResponse>('/jobs/me', { params });
  }

  createJob(request: JobRequest): Observable<JobResponse> {
    return this.api.post<JobResponse>('/jobs', request);
  }

  updateJob(jobId: number, request: JobRequest): Observable<JobResponse> {
    return this.api.put<JobResponse>(`/jobs/${jobId}`, request);
  }

  changeJobStatus(jobId: number, status: JobStatus): Observable<JobResponse> {
    const params = new HttpParams().set('status', status);
    return this.api.patch<JobResponse>(`/jobs/${jobId}/status`, {}, { params });
  }

  deleteJob(jobId: number): Observable<void> {
    return this.api.delete<void>(`/jobs/${jobId}`);
  }

  getJobsByRecruiter(recruiterId: string, status?: JobStatus): Observable<PagedJobResponse> {
    let params = new HttpParams().set('postedBy', recruiterId);
    if (status) {
      params = params.set('status', status);
    }
    return this.api.get<PagedJobResponse>(`/jobs/recruiter/${recruiterId}`, { params });
  }
}
