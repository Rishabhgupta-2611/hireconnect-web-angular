import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIf, NgFor, CurrencyPipe, DatePipe } from '@angular/common';
import { JobSearchRequest, JobResponse, JobStatus, JobType, PagedJobResponse } from '../../../core/models/job.model';
import { Job } from '../../../core/services/job';
import { TokenStorage } from '../../../core/services/token-storage';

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
  private tokenStorage = inject(TokenStorage);

  jobs: JobResponse[] = [];
  isLoading = true;
  errorMessage = '';

  // Pagination state
  currentPage = 0;
  pageSize = 12;
  totalElements = 0;
  totalPages = 0;
  isFirst = true;
  isLast = true;

  // Enum values for template dropdowns
  jobTypes = Object.values(JobType);

  filterForm: FormGroup = this.fb.group({
    title: [''],
    location: [''],
    category: [''],
    type: [''],
    skill: [''],
    experienceRequired: [''],
    salaryMin: [''],
    salaryMax: [''],
  });

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const f = this.filterForm.value;
    const searchRequest: JobSearchRequest = {
      title: f.title || undefined,
      location: f.location || undefined,
      category: f.category || undefined,
      type: f.type || undefined,
      skill: f.skill || undefined,
      experienceRequired: f.experienceRequired ? Number(f.experienceRequired) : undefined,
      salaryMin: f.salaryMin ? Number(f.salaryMin) : undefined,
      salaryMax: f.salaryMax ? Number(f.salaryMax) : undefined,
      status: JobStatus.OPEN,
      page: this.currentPage,
      size: this.pageSize,
      sortBy: 'postedAt',
      sortDirection: 'DESC'
    };

    this.jobService.getJobs(searchRequest).subscribe({
      next: (data: PagedJobResponse) => {
        this.jobs = data.content;
        this.totalElements = data.totalElements;
        this.totalPages = data.totalPages;
        this.isFirst = data.first;
        this.isLast = data.last;
        this.currentPage = data.page;
        this.isLoading = false;
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to load jobs. Please try again later.';
        this.isLoading = false;
      }
    });
  }

  onSearch(): void {
    this.currentPage = 0;
    this.loadJobs();
  }

  resetFilters(): void {
    this.filterForm.reset();
    this.currentPage = 0;
    this.loadJobs();
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages) return;
    this.currentPage = page;
    this.loadJobs();
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(0, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible);
    if (end - start < maxVisible) {
      start = Math.max(0, end - maxVisible);
    }
    for (let i = start; i < end; i++) {
      pages.push(i);
    }
    return pages;
  }

  get isLoggedIn(): boolean {
    return !!this.tokenStorage.getRole();
  }

  getDashboardRoute(): string {
    const role = this.tokenStorage.getRole();
    if (role === 'CANDIDATE') return '/candidate/dashboard';
    if (role === 'RECRUITER') return '/recruiter/dashboard';
    if (role === 'ADMIN') return '/admin/dashboard';
    return '/';
  }
}
