import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIf, NgFor, CurrencyPipe, DatePipe, LowerCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Job } from '../../../core/services/job';
import { Auth } from '../../../core/services/auth';
import { Application } from '../../../core/services/application';
import { JobResponse } from '../../../core/models/job.model';
import { ApplicationRequest } from '../../../core/models/application.model';
import { Candidate } from '../../../core/services/candidate';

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
  public auth = inject(Auth);

  job: JobResponse | null = null;
  isLoading = true;
  errorMessage = '';
  
  isApplying = false;
  applySuccess = false;
  applyError = '';
  resumeUrl = '';
  coverLetter = '';

  // Apply button logic
  isGuest = false;
  isCandidate = false;
  isRecruiterOrAdmin = false;

  ngOnInit(): void {
    this.checkUserRole();
    if (this.isCandidate) {
      this.prefillResumeUrlFromProfile();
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
        if (url && !this.resumeUrl) {
          this.resumeUrl = url;
        }
      },
      error: () => {
        // Ignore; resumeUrl can be entered manually.
      }
    });
  }

  loadJobDetails(jobId: number): void {
    this.isLoading = true;
    this.jobService.getJobById(jobId).subscribe({
      next: (data) => {
        this.job = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load job details. It might have been removed.';
        this.isLoading = false;
      }
    });
  }

  applyForJob(): void {
    if (!this.job) return;
    
    if (!this.resumeUrl || !this.resumeUrl.trim()) {
      this.applyError = 'Resume URL is required to apply.';
      return;
    }

    this.isApplying = true;
    this.applyError = '';
    
    const payload: ApplicationRequest = {
      jobId: this.job.jobId,
      resumeUrl: this.resumeUrl.trim(),
      coverLetter: this.coverLetter?.trim() ? this.coverLetter.trim() : undefined
    };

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
}
