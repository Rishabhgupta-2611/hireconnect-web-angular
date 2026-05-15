import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { JobResponse, JobStatus, PagedJobResponse } from '../../../core/models/job.model';
import { Job } from '../../../core/services/job';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink],
  templateUrl: './jobs.html',
  styleUrls: ['./jobs.scss'],
})
export class Jobs implements OnInit {
  private jobService = inject(Job);
  private router = inject(Router);
  private auth = inject(Auth);

  jobs: JobResponse[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  isDeleting = false;
  JobStatus = JobStatus;

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.isLoading = true;
    this.jobService.getMyJobs().subscribe({
      next: (data: PagedJobResponse) => {
        this.jobs = data.content;
        this.isLoading = false;
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to load your jobs.';
        this.isLoading = false;
      }
    });
  }

  deleteJob(jobId: number): void {
    if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) return;

    this.isDeleting = true;
    this.errorMessage = '';

    this.jobService.deleteJob(jobId).subscribe({
      next: () => {
        this.isDeleting = false;
        this.successMessage = 'Job deleted successfully.';
        this.errorMessage = '';
        this.loadJobs();
      },
      error: (err: any) => {
        this.isDeleting = false;
        this.errorMessage = err.error?.message || 'Failed to delete job.';
        this.successMessage = '';
      }
    });
  }

  changeStatus(jobId: number, status: JobStatus): void {
    if (!confirm(`Are you sure you want to change the job status to ${status}?`)) return;

    this.jobService.changeJobStatus(jobId, status).subscribe({
      next: () => {
        this.successMessage = `Job status changed to ${status}.`;
        this.errorMessage = '';
        this.loadJobs();
      },
      error: (err: any) => {
        console.error(err);
        this.errorMessage = err?.error?.detail || err?.error?.message || 'Failed to change job status';
        this.successMessage = '';
      }
    });
  }
}
