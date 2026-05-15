import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { RecruiterProfileRequest, RecruiterProfileResponse } from '../models/recruiter.model';

@Injectable({ providedIn: 'root' })
export class RecruiterProfileService {
  private api = inject(Api);

  createProfile(request: RecruiterProfileRequest): Observable<RecruiterProfileResponse> {
    return this.api.post<RecruiterProfileResponse>('/profiles/recruiters', request);
  }

  getProfile(userId: string): Observable<RecruiterProfileResponse> {
    return this.api.get<RecruiterProfileResponse>(`/profiles/recruiters/${userId}`);
  }

  updateProfile(userId: string, request: RecruiterProfileRequest): Observable<RecruiterProfileResponse> {
    return this.api.put<RecruiterProfileResponse>(`/profiles/recruiters/${userId}`, request);
  }

  deleteProfile(userId: string): Observable<void> {
    return this.api.delete<void>(`/profiles/recruiters/${userId}`);
  }
}
