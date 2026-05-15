import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { ProfileEnvelopeResponse, CandidateProfileResponse } from '../models/candidate.model';
import { RecruiterProfileResponse } from '../models/recruiter.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private api = inject(Api);

  getMyProfile(): Observable<ProfileEnvelopeResponse> {
    return this.api.get<ProfileEnvelopeResponse>('/profiles/me');
  }

  getCandidateProfileById(userId: string): Observable<CandidateProfileResponse> {
    return this.api.get<CandidateProfileResponse>(`/profiles/candidates/${userId}`);
  }

  getRecruiterProfileById(userId: string): Observable<RecruiterProfileResponse> {
    return this.api.get<RecruiterProfileResponse>(`/profiles/recruiters/${userId}`);
  }

  getProfileByProfileId(profileId: string): Observable<ProfileEnvelopeResponse> {
    return this.api.get<ProfileEnvelopeResponse>(`/profiles/by-profile/${profileId}`);
  }

  searchProfile(email?: string, mobile?: string): Observable<ProfileEnvelopeResponse> {
    const params: Record<string, string> = {};
    if (email) params['email'] = email;
    if (mobile) params['mobile'] = mobile;
    return this.api.get<ProfileEnvelopeResponse>('/profiles/search', { params });
  }

  getAllCandidateProfiles(): Observable<CandidateProfileResponse[]> {
    return this.api.get<CandidateProfileResponse[]>('/profiles/candidates');
  }

  getAllRecruiterProfiles(): Observable<RecruiterProfileResponse[]> {
    return this.api.get<RecruiterProfileResponse[]>('/profiles/recruiters');
  }
}
