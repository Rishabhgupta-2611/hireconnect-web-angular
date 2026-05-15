import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIf, NgFor, CurrencyPipe, DatePipe, LowerCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JobResponse, JobStatus } from '../../../core/models/job.model';
import { Job } from '../../../core/services/job';
import { Auth } from '../../../core/services/auth';
import { Application } from '../../../core/services/application';
import { ApplicationRequest } from '../../../core/models/application.model';
import { Candidate } from '../../../core/services/candidate';
import { SavedJobsService } from '../../../core/services/saved-jobs';
import { getResumeUrl } from '../../../core/utils/resume-url';
import { TokenStorage } from '../../../core/services/token-storage';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [NgIf, NgFor, CurrencyPipe, DatePipe, LowerCasePipe, RouterLink, FormsModule],
  templateUrl: './job-detail.html',
  styleUrl: './job-detail.scss',
})
export class JobDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private jobService = inject(Job);
  private applicationService = inject(Application);
  private candidateService = inject(Candidate);
  private savedJobsService = inject(SavedJobsService);
  public auth = inject(Auth);
  private tokenStorage = inject(TokenStorage);

  job: JobResponse | null = null;
  isLoading = true;
  errorMessage = '';

  isApplying = false;
  applySuccess = false;
  applyError = '';
  coverLetter = '';

  // Resume state
  resumeUrl = '';           // the raw URL from profile (relative API path)
  resumeDisplayUrl = '';    // the absolute URL for viewing in browser
  resumeLoadedFromProfile = false;
  resumeNotFound = false;

  // Bookmark state
  isSaved = false;
  isSaving = false;

  // Apply button logic
  isGuest = false;
  isCandidate = false;
  isRecruiterOrAdmin = false;

  // Expose enum for template use
  JobStatus = JobStatus;

  ngOnInit(): void {
    this.checkUserRole();
    if (this.isCandidate) {
      this.prefillResumeUrlFromProfile();
      this.checkIfJobSaved();
    }
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadJobDetails(Number(id));
    } else {
      this.errorMessage = 'Invalid Job ID';
      this.isLoading = false;
    }
  }

  checkUserRole(): void {
    if (!this.auth.isLoggedIn()) {
      this.isGuest = true;
    } else {
      const role = this.auth.getCurrentUserRole();
      if (role === 'CANDIDATE') {
        this.isCandidate = true;
      } else if (role === 'RECRUITER' || role === 'ADMIN') {
        this.isRecruiterOrAdmin = true;
      }
    }
  }

  prefillResumeUrlFromProfile(): void {
    this.candidateService.getMyProfile().subscribe({
      next: (res) => {
        const url = res.candidateProfile?.resumeUrl;
        if (url && url.trim()) {
          this.resumeUrl = url;
          this.resumeDisplayUrl = getResumeUrl(url);
          this.resumeLoadedFromProfile = true;
          this.resumeNotFound = false;
        } else {
          this.resumeNotFound = true;
          this.resumeLoadedFromProfile = false;
        }
      },
      error: () => {
        this.resumeNotFound = true;
        this.resumeLoadedFromProfile = false;
      }
    });
  }

  checkIfJobSaved(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.savedJobsService.getSavedJobs().subscribe({
      next: (saved) => {
        this.isSaved = saved.some(s => s.jobId === Number(id));
      },
      error: () => {
        // Ignore
      }
    });
  }

  loadJobDetails(jobId: number): void {
    this.isLoading = true;
    this.jobService.getJobById(jobId).subscribe({
      next: (data: JobResponse) => {
        this.job = data;
        this.isLoading = false;
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to load job details. It might have been removed.';
        this.isLoading = false;
      }
    });
  }

  toggleSaveJob(): void {
    if (!this.job) return;
    this.isSaving = true;
    if (this.isSaved) {
      this.savedJobsService.unsaveJob(this.job.jobId).subscribe({
        next: () => {
          this.isSaved = false;
          this.isSaving = false;
        },
        error: () => { this.isSaving = false; }
      });
    } else {
      this.savedJobsService.saveJob(this.job.jobId).subscribe({
        next: () => {
          this.isSaved = true;
          this.isSaving = false;
        },
        error: () => { this.isSaving = false; }
      });
    }
  }

  viewResume(): void {
    if (this.resumeDisplayUrl) {
      window.open(this.resumeDisplayUrl, '_blank');
    }
  }

  applyForJob(): void {
    if (!this.job) return;

    // Resume is now auto-filled from profile by the backend if not provided
    // Only reject if no resume exists at all
    if (!this.resumeUrl && this.resumeNotFound) {
      this.applyError = 'Please upload a resume in your profile before applying.';
      return;
    }

    this.isApplying = true;
    this.applyError = '';

    const payload: ApplicationRequest = {
      jobId: this.job.jobId,
      coverLetter: this.coverLetter?.trim() ? this.coverLetter.trim() : undefined
    };

    // Include resumeUrl if we have it (backend will auto-fill from profile if missing)
    if (this.resumeUrl && this.resumeUrl.trim()) {
      payload.resumeUrl = this.resumeUrl.trim();
    }

    this.applicationService.submitApplication(payload).subscribe({
      next: () => {
        this.isApplying = false;
        this.applySuccess = true;
      },
      error: (err) => {
        this.isApplying = false;
        this.applyError = err.error?.message || 'Failed to submit application. You might have already applied.';
      }
    });
  }

  get isJobOpen(): boolean {
    return this.job?.status === JobStatus.OPEN;
  }

  getDashboardRoute(): string {
    const role = this.tokenStorage.getRole();
    if (role === 'CANDIDATE') return '/candidate/dashboard';
    if (role === 'RECRUITER') return '/recruiter/dashboard';
    if (role === 'ADMIN') return '/admin/dashboard';
    return '/';
  }
}
