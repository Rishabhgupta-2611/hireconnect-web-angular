import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { ResumeUploadResponse, ResumeParseResponse } from '../models/candidate.model';

@Injectable({ providedIn: 'root' })
export class ResumeService {
  private api = inject(Api);

  uploadResume(file: File): Observable<ResumeUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.api.post<ResumeUploadResponse>('/profiles/resume', formData);
  }

  parseResume(file: File): Observable<ResumeParseResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.api.post<ResumeParseResponse>('/profiles/resume/parse', formData);
  }
}
