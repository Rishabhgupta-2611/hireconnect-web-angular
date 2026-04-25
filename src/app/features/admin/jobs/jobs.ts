import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Job } from '../../../core/services/job';
import { JobResponse } from '../../../core/models/job.model';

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
      next: (data) => {
        this.jobs = data;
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
}
