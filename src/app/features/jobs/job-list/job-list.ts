import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIf, NgFor, CurrencyPipe, DatePipe } from '@angular/common';
import { Job } from '../../../core/services/job';
import { JobResponse, JobStatus } from '../../../core/models/job.model';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf, NgFor, CurrencyPipe, DatePipe],
  templateUrl: './job-list.html',
  styleUrl: './job-list.scss',
})
export class JobList implements OnInit {
  private jobService = inject(Job);
  private fb = inject(FormBuilder);

  jobs: JobResponse[] = [];
  isLoading = true;
  errorMessage = '';

  filterForm: FormGroup = this.fb.group({
    title: [''],
    location: [''],
    category: [''],
    experienceRequired: [''],
    salaryMin: [''],
    salaryMax: [''],
    status: [JobStatus.OPEN]
  });

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.jobService.getJobs(this.filterForm.value).subscribe({
      next: (data) => {
        this.jobs = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load jobs. Please try again later.';
        this.isLoading = false;
      }
    });
  }

  onSearch(): void {
    this.loadJobs();
  }

  resetFilters(): void {
    this.filterForm.reset({ status: JobStatus.OPEN });
    this.loadJobs();
  }
}
