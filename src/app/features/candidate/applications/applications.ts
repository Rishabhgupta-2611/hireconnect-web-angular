import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Application } from '../../../core/services/application';
import { ApplicationResponse, ApplicationStatus } from '../../../core/models/application.model';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink, FormsModule],
  templateUrl: './applications.html',
  styleUrl: './applications.scss',
})
export class Applications implements OnInit {
  private applicationService = inject(Application);

  applications: ApplicationResponse[] = [];
  filteredApplications: ApplicationResponse[] = [];
  isLoading = true;
  errorMessage = '';
  ApplicationStatus = ApplicationStatus;

  // Filters
  selectedStatus = '';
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
  activeCount = 0;
  offeredCount = 0;
  rejectedCount = 0;

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.applicationService.getMyApplications().subscribe({
      next: (data) => {
        this.applications = data;
        this.filteredApplications = [...data];
        this.computeStats();
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load applications.';
        this.isLoading = false;
      }
    });
  }

  private computeStats(): void {
    this.totalCount = this.applications.length;
    this.activeCount = this.applications.filter(a =>
      a.status === ApplicationStatus.APPLIED ||
      a.status === ApplicationStatus.SHORTLISTED ||
      a.status === ApplicationStatus.INTERVIEW_SCHEDULED
    ).length;
    this.offeredCount = this.applications.filter(a => a.status === ApplicationStatus.OFFERED).length;
    this.rejectedCount = this.applications.filter(a => a.status === ApplicationStatus.REJECTED).length;
  }

  onFilterChange(): void {
    if (!this.selectedStatus) {
      this.filteredApplications = [...this.applications];
    } else {
      this.filteredApplications = this.applications.filter(a => a.status === this.selectedStatus);
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'APPLIED': return 'badge-applied';
      case 'SHORTLISTED': return 'badge-shortlisted';
      case 'INTERVIEW_SCHEDULED': return 'badge-interview';
      case 'OFFERED': return 'badge-offered';
      case 'REJECTED': return 'badge-rejected';
      case 'WITHDRAWN': return 'badge-withdrawn';
      default: return 'bg-secondary';
    }
  }
}
