import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { CandidateProfileRequest, CandidateProfileResponse } from '../models/candidate.model';

@Injectable({ providedIn: 'root' })
export class CandidateProfileService {
  private api = inject(Api);

  createProfile(request: CandidateProfileRequest): Observable<CandidateProfileResponse> {
    return this.api.post<CandidateProfileResponse>('/profiles/candidates', request);
  }

  getProfile(userId: string): Observable<CandidateProfileResponse> {
    return this.api.get<CandidateProfileResponse>(`/profiles/candidates/${userId}`);
  }

  updateProfile(userId: string, request: CandidateProfileRequest): Observable<CandidateProfileResponse> {
    return this.api.put<CandidateProfileResponse>(`/profiles/candidates/${userId}`, request);
  }

  deleteProfile(userId: string): Observable<void> {
    return this.api.delete<void>(`/profiles/candidates/${userId}`);
  }
}
