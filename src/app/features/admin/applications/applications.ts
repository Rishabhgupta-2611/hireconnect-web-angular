import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Application } from '../../../core/services/application';
import { ApplicationResponse, ApplicationStatus } from '../../../core/models/application.model';
import { getResumeUrl } from '../../../core/utils/resume-url';
import { UserDisplayService } from '../../../core/services/user-display';

@Component({
  selector: 'app-admin-applications',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, FormsModule, RouterLink],
  templateUrl: './applications.html',
  styleUrl: './applications.scss',
})
export class AdminApplications implements OnInit {
  private applicationService = inject(Application);
  userDisplay = inject(UserDisplayService);

  applications: ApplicationResponse[] = [];
  isLoading = true;
  errorMessage = '';

  selectedStatus: string = '';
  filterJobId: string = '';
  filterCandidateId: string = '';

  ApplicationStatus = ApplicationStatus;

  statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: ApplicationStatus.APPLIED, label: 'Applied' },
    { value: ApplicationStatus.SHORTLISTED, label: 'Shortlisted' },
    { value: ApplicationStatus.INTERVIEW_SCHEDULED, label: 'Interview Scheduled' },
    { value: ApplicationStatus.OFFERED, label: 'Offered' },
    { value: ApplicationStatus.REJECTED, label: 'Rejected' },
    { value: ApplicationStatus.WITHDRAWN, label: 'Withdrawn' },
  ];

  // Summary stats
  totalCount = 0;
  appliedCount = 0;
  shortlistedCount = 0;
  interviewCount = 0;
  offeredCount = 0;
  rejectedCount = 0;
  withdrawnCount = 0;

  ngOnInit(): void {
    this.userDisplay.loadAll().subscribe(() => this.loadApplications());
  }

  loadApplications(): void {
    this.isLoading = true;
    this.errorMessage = '';

    // Determine which API call to use
    if (this.selectedStatus) {
      this.applicationService.getApplicationsByStatus(this.selectedStatus as ApplicationStatus).subscribe({
        next: (data) => this.handleData(data),
        error: (err) => this.handleError(err)
      });
    } else if (this.filterCandidateId.trim()) {
      this.applicationService.getApplicationsByCandidate(this.filterCandidateId.trim()).subscribe({
        next: (data) => this.handleData(data),
        error: (err) => this.handleError(err)
      });
    } else if (this.filterJobId.trim()) {
      this.applicationService.getApplicationsByJob(Number(this.filterJobId.trim())).subscribe({
        next: (data) => this.handleData(data),
        error: (err) => this.handleError(err)
      });
    } else {
      this.applicationService.getAllApplications().subscribe({
        next: (data) => this.handleData(data),
        error: (err) => this.handleError(err)
      });
    }
  }

  private handleData(data: ApplicationResponse[]): void {
    this.applications = data;
    this.computeStats(data);
    this.isLoading = false;
  }

  private handleError(err: any): void {
    this.errorMessage = err.error?.message || 'Failed to load applications.';
    this.isLoading = false;
  }

  private computeStats(data: ApplicationResponse[]): void {
    this.totalCount = data.length;
    this.appliedCount = data.filter(a => a.status === ApplicationStatus.APPLIED).length;
    this.shortlistedCount = data.filter(a => a.status === ApplicationStatus.SHORTLISTED).length;
    this.interviewCount = data.filter(a => a.status === ApplicationStatus.INTERVIEW_SCHEDULED).length;
    this.offeredCount = data.filter(a => a.status === ApplicationStatus.OFFERED).length;
    this.rejectedCount = data.filter(a => a.status === ApplicationStatus.REJECTED).length;
    this.withdrawnCount = data.filter(a => a.status === ApplicationStatus.WITHDRAWN).length;
  }

  /** Filter by candidate using dropdown selection */
  onCandidateSelect(userId: string): void {
    this.filterCandidateId = userId;
    this.loadApplications();
  }

  onFilterChange(): void {
    this.loadApplications();
  }

  clearFilters(): void {
    this.selectedStatus = '';
    this.filterJobId = '';
    this.filterCandidateId = '';
    this.loadApplications();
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

  viewResume(url: string | undefined): void {
    const resolved = getResumeUrl(url);
    if (resolved) {
      window.open(resolved, '_blank');
    }
  }
}
