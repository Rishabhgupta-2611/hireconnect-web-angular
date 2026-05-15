import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileService } from '../../../core/services/profile';
import { CandidateProfileResponse } from '../../../core/models/candidate.model';
import { RecruiterProfileResponse } from '../../../core/models/recruiter.model';
import { getResumeUrl } from '../../../core/utils/resume-url';

@Component({
  selector: 'app-profile-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile-detail.html',
  styleUrl: './profile-detail.scss'
})
export class ProfileDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private profileService = inject(ProfileService);

  role = '';
  userId = '';
  isLoading = true;
  errorMessage = '';

  candidateProfile: CandidateProfileResponse | null = null;
  recruiterProfile: RecruiterProfileResponse | null = null;

  ngOnInit(): void {
    this.role = this.route.snapshot.paramMap.get('role') || '';
    this.userId = this.route.snapshot.paramMap.get('userId') || '';

    if (!this.role || !this.userId || this.userId === 'undefined') {
      this.errorMessage = 'Invalid profile parameters.';
      this.isLoading = false;
      return;
    }

    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    if (this.role === 'candidate') {
      this.profileService.getCandidateProfileById(this.userId).subscribe({
        next: (data) => {
          this.candidateProfile = data;
          this.isLoading = false;
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to load candidate profile.';
          this.isLoading = false;
        }
      });
    } else if (this.role === 'recruiter') {
      this.profileService.getRecruiterProfileById(this.userId).subscribe({
        next: (data) => {
          this.recruiterProfile = data;
          this.isLoading = false;
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to load recruiter profile.';
          this.isLoading = false;
        }
      });
    } else {
      this.errorMessage = 'Unsupported role for profile viewing.';
      this.isLoading = false;
    }
  }

  viewResume(url: string | undefined): void {
    const resolved = getResumeUrl(url);
    if (resolved) {
      window.open(resolved, '_blank');
    }
  }
}
