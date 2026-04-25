import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { ProfileEnvelopeResponse, CandidateProfileResponse } from '../models/candidate.model';

@Injectable({ providedIn: 'root' })
export class Candidate {
  private api = inject(Api);

  getMyProfile(): Observable<ProfileEnvelopeResponse> {
    return this.api.get<ProfileEnvelopeResponse>('/profiles/me');
  }

  updateProfile(userId: string, data: any): Observable<CandidateProfileResponse> {
    return this.api.put<CandidateProfileResponse>(`/profiles/candidates/${userId}`, data);
  }
}
