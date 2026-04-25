import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { JobResponse, JobStatus } from '../models/job.model';
import { HttpParams } from '@angular/common/http';

export type JobSearchFilters = Partial<{
  title: string;
  category: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  experienceRequired: number;
  status: JobStatus;
  postedBy: string;
}>;

@Injectable({
  providedIn: 'root'
})
export class Job {
  private api = inject(Api);

  getJobs(filters: JobSearchFilters = {}): Observable<JobResponse[]> {
    let params = new HttpParams();
    const supportedKeys: (keyof JobSearchFilters)[] = [
      'title',
      'category',
      'location',
      'salaryMin',
      'salaryMax',
      'experienceRequired',
      'status',
      'postedBy'
    ];

    supportedKeys.forEach((key) => {
      const value = filters[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(String(key), String(value));
      }
    });
    return this.api.get<JobResponse[]>('/jobs', { params });
  }

  getJobById(jobId: number): Observable<JobResponse> {
    return this.api.get<JobResponse>(`/jobs/${jobId}`);
  }

  getMyJobs(status?: JobStatus): Observable<JobResponse[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.api.get<JobResponse[]>('/jobs/me', params ? { params } : undefined);
  }

  createJob(data: any): Observable<JobResponse> {
    return this.api.post<JobResponse>('/jobs', data);
  }

  updateJob(jobId: number, data: any): Observable<JobResponse> {
    return this.api.put<JobResponse>(`/jobs/${jobId}`, data);
  }

  changeStatus(jobId: number, status: JobStatus): Observable<JobResponse> {
    const params = new HttpParams().set('status', status);
    return this.api.patch<JobResponse>(`/jobs/${jobId}/status`, {}, { params });
  }
}
