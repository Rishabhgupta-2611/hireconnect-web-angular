import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { NgIf, DatePipe } from '@angular/common';
import { Application } from '../../../core/services/application';
import { ApplicationResponse, ApplicationStatus } from '../../../core/models/application.model';

@Component({
  selector: 'app-application-detail',
  standalone: true,
  imports: [NgIf, DatePipe, RouterLink],
  templateUrl: './application-detail.html',
  styleUrl: './application-detail.scss',
})
export class ApplicationDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private applicationService = inject(Application);

  application: ApplicationResponse | null = null;
  isLoading = true;
  errorMessage = '';
  isWithdrawing = false;
  ApplicationStatus = ApplicationStatus;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadApplication(id);
    } else {
      this.errorMessage = 'Invalid Application ID';
      this.isLoading = false;
    }
  }

  loadApplication(id: string): void {
    this.applicationService.getApplicationById(id).subscribe({
      next: (data) => {
        this.application = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load application details.';
        this.isLoading = false;
      }
    });
  }

  withdraw(): void {
    if (!this.application || !confirm('Are you sure you want to withdraw this application?')) return;
    
    this.isWithdrawing = true;
    this.applicationService.withdrawApplication(this.application.applicationId).subscribe({
      next: (data) => {
        this.application = data;
        this.isWithdrawing = false;
      },
      error: (err) => {
        alert(err.error?.message || 'Failed to withdraw application.');
        this.isWithdrawing = false;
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
