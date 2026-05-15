import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Job } from '../../../core/services/job';
import { JobResponse, JobStatus, PagedJobResponse } from '../../../core/models/job.model';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, ReactiveFormsModule],
  templateUrl: './jobs.html',
  styleUrl: './jobs.scss',
})
export class Jobs implements OnInit {
  private jobService = inject(Job);
  private fb = inject(FormBuilder);

  jobs: JobResponse[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  JobStatus = JobStatus;

  /** Track which job's status dropdown is currently open */
  openDropdownJobId: number | null = null;

  /** Track which job is currently saving */
  savingJobId: number | null = null;

  filterForm: FormGroup = this.fb.group({
    status: [''],
    category: [''],
    location: ['']
  });

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.isLoading = true;
    this.jobService.getJobs(this.filterForm.value).subscribe({
      next: (data: PagedJobResponse) => {
        this.jobs = data.content;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load jobs.';
        this.isLoading = false;
      }
    });
  }

  onFilter(): void {
    this.loadJobs();
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.loadJobs();
  }

  toggleDropdown(jobId: number): void {
    this.openDropdownJobId = this.openDropdownJobId === jobId ? null : jobId;
  }

  changeStatus(job: JobResponse, newStatus: JobStatus): void {
    this.openDropdownJobId = null;

    if (job.status === newStatus) return;

    this.savingJobId = job.jobId;
    this.jobService.changeJobStatus(job.jobId, newStatus).subscribe({
      next: () => {
        job.status = newStatus; // optimistic update
        this.successMessage = `Job status updated to ${newStatus}.`;
        this.errorMessage = '';
        this.savingJobId = null;
        this.loadJobs();
      },
      error: (err) => {
        this.errorMessage = err?.error?.detail || 'Failed to change job status.';
        this.successMessage = '';
        this.savingJobId = null;
      }
    });
  }

  deleteJob(job: JobResponse): void {
    if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      return;
    }
    this.jobService.deleteJob(job.jobId).subscribe({
      next: () => {
        this.successMessage = 'Job deleted successfully.';
        this.errorMessage = '';
        this.loadJobs();
      },
      error: () => {
        this.errorMessage = 'Failed to delete job.';
        this.successMessage = '';
      }
    });
  }
}
