import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';  // ADD
import { SavedJobsService } from '../../../core/services/saved-jobs';
import { SavedJobResponse } from '../../../core/models/candidate.model';

@Component({
  selector: 'app-saved-jobs',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink],  // ADD RouterLink
  templateUrl: './saved-jobs.html',
  styleUrl: './saved-jobs.scss'
})
export class SavedJobs implements OnInit {
  private savedJobsService = inject(SavedJobsService);

  isLoading = true;
  errorMessage = '';
  successMessage = '';
  savedJobs: SavedJobResponse[] = [];

  ngOnInit(): void {
    this.loadSavedJobs();
  }

  loadSavedJobs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.savedJobsService.getSavedJobs().subscribe({
      next: (jobs: SavedJobResponse[]) => {
        this.savedJobs = jobs;
        this.isLoading = false;
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to load saved jobs.';
        this.isLoading = false;
      }
    });
  }

  unsaveJob(jobId: number): void {
    if (!confirm('Are you sure you want to remove this job from your saved jobs?')) {
      return;
    }

    this.savedJobsService.unsaveJob(jobId).subscribe({
      next: () => {
        this.successMessage = 'Job removed from saved jobs successfully!';
        this.savedJobs = this.savedJobs.filter(job => job.jobId !== jobId);
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to remove job from saved jobs.';
      }
    });
  }

  formatSalary(min: number, max: number): string {
    if (min && max) {
      return `₹${min.toLocaleString('en-IN')} - ₹${max.toLocaleString('en-IN')}`;
    } else if (min) {
      return `From ₹${min.toLocaleString('en-IN')}`;
    } else if (max) {
      return `Up to ₹${max.toLocaleString('en-IN')}`;
    }
    return 'Not specified';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
}