import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Job } from '../../../core/services/job';
import { JobResponse, JobStatus } from '../../../core/models/job.model';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink],
  templateUrl: './jobs.html',
  styleUrl: './jobs.scss',
})
export class Jobs implements OnInit {
  private jobService = inject(Job);

  jobs: JobResponse[] = [];
  isLoading = true;
  errorMessage = '';
  JobStatus = JobStatus;

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.isLoading = true;
    this.jobService.getMyJobs().subscribe({
      next: (data) => {
        this.jobs = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load your jobs.';
        this.isLoading = false;
      }
    });
  }

  changeStatus(jobId: number, status: JobStatus): void {
    if (!confirm(`Are you sure you want to mark this job as ${status}?`)) return;

    this.jobService.changeStatus(jobId, status).subscribe({
      next: () => this.loadJobs(),
      error: (err) => alert(err.error?.message || 'Failed to update status.')
    });
  }
}
