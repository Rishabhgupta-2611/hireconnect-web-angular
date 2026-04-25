import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Application } from '../../../core/services/application';
import { ApplicationResponse, ApplicationStatus } from '../../../core/models/application.model';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink],
  templateUrl: './applications.html',
  styleUrl: './applications.scss',
})
export class Applications implements OnInit {
  private applicationService = inject(Application);

  applications: ApplicationResponse[] = [];
  isLoading = true;
  errorMessage = '';
  ApplicationStatus = ApplicationStatus;

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.applicationService.getMyApplications().subscribe({
      next: (data) => {
        this.applications = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load applications.';
        this.isLoading = false;
      }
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
}
