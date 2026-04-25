import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { RecruiterProfileResponse } from '../models/recruiter.model';

@Injectable({ providedIn: 'root' })
export class Recruiter {
  private api = inject(Api);

  getMyProfile(): Observable<any> {
    return this.api.get<any>('/profiles/me');
  }

  updateProfile(userId: string, data: any): Observable<RecruiterProfileResponse> {
    return this.api.put<RecruiterProfileResponse>(`/profiles/recruiters/${userId}`, data);
  }
}
