import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { SavedJobResponse } from '../models/candidate.model';

@Injectable({ providedIn: 'root' })
export class SavedJobsService {
  private api = inject(Api);

  getSavedJobs(): Observable<SavedJobResponse[]> {
    return this.api.get<SavedJobResponse[]>('/profiles/saved-jobs');
  }

  saveJob(jobId: number): Observable<void> {
    return this.api.post<void>(`/profiles/saved-jobs/${jobId}`, {});
  }

  unsaveJob(jobId: number): Observable<void> {
    return this.api.delete<void>(`/profiles/saved-jobs/${jobId}`);
  }
}
