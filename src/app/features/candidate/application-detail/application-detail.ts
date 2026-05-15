import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { NgIf, DatePipe } from '@angular/common';
import { Application } from '../../../core/services/application';
import { ApplicationResponse, ApplicationStatus } from '../../../core/models/application.model';
import { getResumeUrl } from '../../../core/utils/resume-url';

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

  isStatusReached(stage: string): boolean {
    const pipeline = ['APPLIED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'OFFERED'];
    if (!this.application) return false;
    const currentIndex = pipeline.indexOf(this.application.status);
    const stageIndex = pipeline.indexOf(stage);
    if (currentIndex === -1 || stageIndex === -1) {
      // For terminal states like REJECTED/WITHDRAWN, show up to where they got
      if (this.application.status === 'REJECTED' || this.application.status === 'WITHDRAWN') {
        // Determine from updatedAt context, but simplify: just show APPLIED as reached
        return stage === 'APPLIED';
      }
      return false;
    }
    return stageIndex <= currentIndex;
  }

  getResumeDisplayUrl(url: string | undefined): string {
    return getResumeUrl(url);
  }

  viewResume(url: string | undefined): void {
    const resolved = getResumeUrl(url);
    if (resolved) {
      window.open(resolved, '_blank');
    }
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
