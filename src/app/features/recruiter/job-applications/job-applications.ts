import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { Application } from '../../../core/services/application';
import { ApplicationResponse, ApplicationStatus } from '../../../core/models/application.model';

@Component({
  selector: 'app-job-applications',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink],
  templateUrl: './job-applications.html',
  styleUrl: './job-applications.scss',
})
export class JobApplications implements OnInit {
  private route = inject(ActivatedRoute);
  private applicationService = inject(Application);

  jobId: number | null = null;
  applications: ApplicationResponse[] = [];
  isLoading = true;
  errorMessage = '';
  ApplicationStatus = ApplicationStatus;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.jobId = Number(idParam);
      this.loadApplications();
    } else {
      this.errorMessage = 'Invalid Job ID';
      this.isLoading = false;
    }
  }

  loadApplications(): void {
    if (!this.jobId) return;
    this.isLoading = true;
    this.applicationService.getApplicationsByJob(this.jobId).subscribe({
      next: (data) => {
        this.applications = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load applications for this job.';
        this.isLoading = false;
      }
    });
  }

  updateStatus(appId: string, status: ApplicationStatus): void {
    if (!confirm(`Are you sure you want to change status to ${status}?`)) return;

    this.applicationService.updateApplicationStatus(appId, status).subscribe({
      next: () => this.loadApplications(),
      error: (err) => alert('Failed to update status.')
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

  nextStatuses(current: ApplicationStatus): ApplicationStatus[] {
    switch (current) {
      case ApplicationStatus.APPLIED:
        return [ApplicationStatus.SHORTLISTED, ApplicationStatus.REJECTED];
      case ApplicationStatus.SHORTLISTED:
        return [ApplicationStatus.INTERVIEW_SCHEDULED, ApplicationStatus.REJECTED];
      case ApplicationStatus.INTERVIEW_SCHEDULED:
        return [ApplicationStatus.OFFERED, ApplicationStatus.REJECTED];
      default:
        return [];
    }
  }
}
