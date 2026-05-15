import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIf, NgFor } from '@angular/common';
import { Job } from '../../../core/services/job';
import { JobType } from '../../../core/models/job.model';

@Component({
  selector: 'app-job-form',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, NgFor, RouterLink],
  templateUrl: './job-form.html',
  styleUrl: './job-form.scss',
})
export class JobForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private jobService = inject(Job);

  jobId: number | null = null;
  isEditMode = false;
  isLoading = false;
  isSaving = false;
  errorMessage = '';

  jobTypes = Object.values(JobType);

  jobForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    company: [''],
    description: ['', [Validators.required, Validators.minLength(20)]],
    location: ['', Validators.required],
    type: [JobType.FULL_TIME, Validators.required],
    category: ['', Validators.required],
    experienceRequired: [0, [Validators.required, Validators.min(0)]],
    salaryMin: [null, [Validators.required, Validators.min(0.01)]],
    salaryMax: [null, [Validators.required, Validators.min(0.01)]],
    skills: ['', Validators.required] // comma-separated input, must produce >= 1 skill
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.jobId = Number(idParam);
      this.isEditMode = true;
      this.loadJob();
    }
  }

  loadJob(): void {
    if (!this.jobId) return;
    
    this.isLoading = true;
    this.jobService.getJobById(this.jobId).subscribe({
      next: (job) => {
        this.jobForm.patchValue({
          title: job.title,
          company: job.company ?? '',
          description: job.description,
          location: job.location,
          type: job.type,
          category: job.category,
          experienceRequired: job.experienceRequired,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          skills: job.skills ? job.skills.join(', ') : ''
        });
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load job details.';
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.jobForm.invalid) return;

    this.isSaving = true;
    this.errorMessage = '';

    const formValue = this.jobForm.value;
    const skills = formValue.skills
      ? String(formValue.skills)
          .split(',')
          .map((s: string) => s.trim())
          .filter((s: string) => s)
      : [];

    if (skills.length < 1) {
      this.isSaving = false;
      this.errorMessage = 'At least one skill is required.';
      return;
    }

    if (formValue.salaryMin != null && formValue.salaryMax != null && Number(formValue.salaryMax) < Number(formValue.salaryMin)) {
      this.isSaving = false;
      this.errorMessage = 'Maximum salary must be greater than or equal to minimum salary.';
      return;
    }

    const payload = {
      ...formValue,
      skills
    };

    if (this.isEditMode && this.jobId) {
      this.jobService.updateJob(this.jobId, payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.router.navigate(['/recruiter/jobs']);
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to update job.';
        }
      });
    } else {
      this.jobService.createJob(payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.router.navigate(['/recruiter/jobs']);
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to create job.';
        }
      });
    }
  }
}
