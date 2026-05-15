import { Injectable, inject } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ProfileService } from './profile';
import { CandidateProfileResponse } from '../models/candidate.model';
import { RecruiterProfileResponse } from '../models/recruiter.model';

export interface UserDisplayOption {
  userId: string;
  name: string;
  email: string;
  role: 'CANDIDATE' | 'RECRUITER';
  companyName?: string;
  label: string;
}

@Injectable({ providedIn: 'root' })
export class UserDisplayService {
  private profileService = inject(ProfileService);

  /** Maps: userId → display info */
  candidateMap: Record<string, UserDisplayOption> = {};
  recruiterMap: Record<string, UserDisplayOption> = {};

  /** Dropdown options */
  candidateOptions: UserDisplayOption[] = [];
  recruiterOptions: UserDisplayOption[] = [];

  private loaded = false;

  /** Load all profiles and build maps. Safe to call multiple times. */
  loadAll() {
    if (this.loaded) return of(true);
    return forkJoin({
      candidates: this.profileService.getAllCandidateProfiles().pipe(catchError(() => of([] as CandidateProfileResponse[]))),
      recruiters: this.profileService.getAllRecruiterProfiles().pipe(catchError(() => of([] as RecruiterProfileResponse[])))
    }).pipe(
      map(({ candidates, recruiters }) => {
        this.candidateOptions = candidates.map(c => {
          const opt: UserDisplayOption = {
            userId: c.userId,
            name: c.fullName || 'Candidate',
            email: c.email || '',
            role: 'CANDIDATE',
            label: `${c.fullName || 'Candidate'} — ${c.email || 'N/A'}`
          };
          this.candidateMap[c.userId] = opt;
          return opt;
        });

        this.recruiterOptions = recruiters.map(r => {
          const opt: UserDisplayOption = {
            userId: r.userId,
            name: r.fullName || 'Recruiter',
            email: r.email || '',
            role: 'RECRUITER',
            companyName: r.companyName || '',
            label: `${r.fullName || 'Recruiter'} — ${r.companyName || ''} — ${r.email || 'N/A'}`
          };
          this.recruiterMap[r.userId] = opt;
          return opt;
        });

        this.loaded = true;
        return true;
      })
    );
  }

  /** Get display name for a candidate userId */
  getCandidateName(userId: string): string {
    const c = this.candidateMap[userId];
    return c ? c.name : 'Candidate';
  }

  /** Get display label for a candidate userId */
  getCandidateLabel(userId: string): string {
    const c = this.candidateMap[userId];
    return c ? `${c.name} (${c.email})` : 'Candidate';
  }

  /** Get display name for a recruiter userId */
  getRecruiterName(userId: string): string {
    const r = this.recruiterMap[userId];
    return r ? r.name : 'Recruiter';
  }

  /** Get display label for a recruiter userId */
  getRecruiterLabel(userId: string): string {
    const r = this.recruiterMap[userId];
    return r ? `${r.name} — ${r.companyName || ''} (${r.email})` : 'Recruiter';
  }

  /** Get display label for any userId (checks both maps) */
  getUserLabel(userId: string): string {
    if (this.candidateMap[userId]) return this.getCandidateLabel(userId);
    if (this.recruiterMap[userId]) return this.getRecruiterLabel(userId);
    return 'User';
  }
}
