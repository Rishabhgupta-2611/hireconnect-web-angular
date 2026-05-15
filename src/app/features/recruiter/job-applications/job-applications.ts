import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIf, NgFor, DatePipe, SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Application } from '../../../core/services/application';
import { ProfileService } from '../../../core/services/profile';
import { Job } from '../../../core/services/job';
import { ApplicationResponse, ApplicationStatus } from '../../../core/models/application.model';
import { CandidateProfileResponse } from '../../../core/models/candidate.model';
import { JobResponse } from '../../../core/models/job.model';
import { getResumeUrl } from '../../../core/utils/resume-url';

export interface EnrichedApplication extends ApplicationResponse {
  candidateName?: string;
  candidateEmail?: string;
  candidateSkills?: string[];
  candidateExperience?: number;
  jobTitle?: string;
}

@Component({
  selector: 'app-job-applications',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink, FormsModule, SlicePipe],
  templateUrl: './job-applications.html',
  styleUrl: './job-applications.scss',
})
export class JobApplications implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private applicationService = inject(Application);
  private profileService = inject(ProfileService);
  private jobService = inject(Job);

  jobId: number | null = null;
  applications: EnrichedApplication[] = [];
  filteredApplications: EnrichedApplication[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  selectedStatus: string = '';
  searchQuery: string = '';
  ApplicationStatus = ApplicationStatus;

  getResumeDisplayUrl(url: string | undefined): string {
    return getResumeUrl(url);
  }

  viewResume(url: string | undefined): void {
    const resolved = getResumeUrl(url);
    if (resolved) {
      window.open(resolved, '_blank');
    }
  }

  /** Cache for candidate profiles to avoid redundant calls */
  private profileCache = new Map<string, CandidateProfileResponse>();
  /** Cache for job details */
  private jobCache = new Map<number, JobResponse>();

  statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: ApplicationStatus.APPLIED, label: 'Applied' },
    { value: ApplicationStatus.SHORTLISTED, label: 'Shortlisted' },
    { value: ApplicationStatus.INTERVIEW_SCHEDULED, label: 'Interview Scheduled' },
    { value: ApplicationStatus.OFFERED, label: 'Offered' },
    { value: ApplicationStatus.REJECTED, label: 'Rejected' },
    { value: ApplicationStatus.WITHDRAWN, label: 'Withdrawn' },
  ];

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.jobId = Number(idParam);
      this.loadApplications();
    } else {
      // No job ID = load all recruiter applications
      this.loadAllRecruiterApplications();
    }
  }

  loadApplications(): void {
    if (!this.jobId) return;
    this.isLoading = true;

    const obs = this.selectedStatus
      ? this.applicationService.getApplicationsByJobAndStatus(this.jobId, this.selectedStatus as ApplicationStatus)
      : this.applicationService.getApplicationsByJob(this.jobId);

    obs.subscribe({
      next: (data) => {
        this.applications = data as EnrichedApplication[];
        this.enrichApplications();
      },
      error: () => {
        this.errorMessage = 'Failed to load applications for this job.';
        this.isLoading = false;
      }
    });
  }

  loadAllRecruiterApplications(): void {
    this.isLoading = true;

    const obs = this.selectedStatus
      ? this.applicationService.getMyRecruiterApplicationsByStatus(this.selectedStatus as ApplicationStatus)
      : this.applicationService.getMyRecruiterApplications();

    obs.subscribe({
      next: (data) => {
        this.applications = data as EnrichedApplication[];
        this.enrichApplications();
      },
      error: () => {
        this.errorMessage = 'Failed to load applications.';
        this.isLoading = false;
      }
    });
  }

  /**
   * Enriches applications with candidate profile and job details.
   * Uses profile-service lookup for candidate info and job-service for job title.
   */
  private enrichApplications(): void {
    if (this.applications.length === 0) {
      this.filteredApplications = [];
      this.isLoading = false;
      return;
    }

    // Collect unique candidateIds and jobIds to fetch
    const uniqueCandidateIds = [...new Set(this.applications.map(a => a.candidateId))];
    const uniqueJobIds = [...new Set(this.applications.map(a => a.jobId))];

    const profileObs = uniqueCandidateIds
      .filter(id => !this.profileCache.has(id))
      .map(id =>
        this.profileService.getCandidateProfileById(id).pipe(
          catchError(() => of(null))
        )
      );

    const jobObs = uniqueJobIds
      .filter(id => !this.jobCache.has(id))
      .map(id =>
        this.jobService.getJobById(id).pipe(
          catchError(() => of(null))
        )
      );

    forkJoin([
      profileObs.length > 0 ? forkJoin(profileObs) : of([]),
      jobObs.length > 0 ? forkJoin(jobObs) : of([])
    ]).subscribe({
      next: ([profiles, jobs]) => {
        // Cache profiles
        (profiles as (CandidateProfileResponse | null)[]).forEach(p => {
          if (p && p.userId) this.profileCache.set(p.userId, p);
        });
        // Cache jobs
        (jobs as (JobResponse | null)[]).forEach(j => {
          if (j && j.jobId) this.jobCache.set(j.jobId, j);
        });

        // Enrich
        this.applications.forEach(app => {
          const profile = this.profileCache.get(app.candidateId);
          const job = this.jobCache.get(app.jobId);
          if (profile) {
            app.candidateName = profile.fullName || 'N/A';
            app.candidateEmail = profile.email || '';
            app.candidateSkills = profile.skills || [];
            app.candidateExperience = profile.experience;
          }
          if (job) {
            app.jobTitle = job.title || 'N/A';
          }
        });

        this.applySearchFilter();
        this.isLoading = false;
      },
      error: () => {
        // Even if enrichment fails, show applications with IDs
        this.applySearchFilter();
        this.isLoading = false;
      }
    });
  }

  onStatusFilterChange(): void {
    if (this.jobId) {
      this.loadApplications();
    } else {
      this.loadAllRecruiterApplications();
    }
  }

  onSearchChange(): void {
    this.applySearchFilter();
  }

  private applySearchFilter(): void {
    if (!this.searchQuery.trim()) {
      this.filteredApplications = [...this.applications];
      return;
    }
    const q = this.searchQuery.toLowerCase().trim();
    this.filteredApplications = this.applications.filter(app =>
      (app.candidateName && app.candidateName.toLowerCase().includes(q)) ||
      (app.candidateEmail && app.candidateEmail.toLowerCase().includes(q)) ||
      (app.jobTitle && app.jobTitle.toLowerCase().includes(q))
    );
  }

  updateStatus(appId: string, status: ApplicationStatus): void {
    const labels: Record<string, string> = {
      SHORTLISTED: 'shortlist',
      REJECTED: 'reject',
      INTERVIEW_SCHEDULED: 'schedule interview for',
      OFFERED: 'send offer to',
    };
    const label = labels[status] || status;
    if (!confirm(`Are you sure you want to ${label} this candidate?`)) return;

    this.applicationService.updateApplicationStatus(appId, status).subscribe({
      next: () => {
        this.successMessage = `Application status updated to ${status}.`;
        this.errorMessage = '';
        if (this.jobId) {
          this.loadApplications();
        } else {
          this.loadAllRecruiterApplications();
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to update status.';
        this.successMessage = '';
      }
    });
  }

  scheduleInterview(app: EnrichedApplication): void {
    this.router.navigate(['/recruiter/interviews'], {
      queryParams: { applicationId: app.applicationId }
    });
  }

  messageCandidate(candidateId: string): void {
    this.router.navigate(['/recruiter/messages'], {
      queryParams: { contactId: candidateId }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'APPLIED': return 'bg-secondary';
      case 'SHORTLISTED': return 'bg-info text-dark';
      case 'INTERVIEW_SCHEDULED': return 'bg-primary';
      case 'OFFERED': return 'bg-success';
      case 'REJECTED': return 'bg-danger';
      case 'WITHDRAWN': return 'bg-dark';
      default: return 'bg-secondary';
    }
  }

  isTerminal(status: string): boolean {
    return status === 'OFFERED' || status === 'REJECTED' || status === 'WITHDRAWN';
  }
}
