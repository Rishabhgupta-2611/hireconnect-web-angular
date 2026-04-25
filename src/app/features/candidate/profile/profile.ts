import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Candidate } from '../../../core/services/candidate';
import { CandidateProfileResponse } from '../../../core/models/candidate.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private candidateService = inject(Candidate);
  private fb = inject(FormBuilder);

  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  userId = '';

  profileForm: FormGroup = this.fb.group({
    fullName: ['', Validators.required],
    email: [{value: '', disabled: true}],
    mobile: ['', [Validators.required, Validators.pattern('^[6-9]\\d{9}$')]],
    location: [''],
    bio: [''],
    experience: [0, Validators.min(0)]
  });

  ngOnInit(): void {
    this.candidateService.getMyProfile().subscribe({
      next: (res) => {
        if (res.candidateProfile) {
          this.userId = res.candidateProfile.userId || '';
          this.profileForm.patchValue(res.candidateProfile);
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load profile.';
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    // The backend expects email in the request, but we have it disabled.
    // We should get the raw value.
    const requestData = this.profileForm.getRawValue();

    this.candidateService.updateProfile(this.userId, requestData).subscribe({
      next: (res) => {
        this.isSaving = false;
        this.successMessage = 'Profile updated successfully!';
      },
      error: (err) => {
        this.isSaving = false;
        this.errorMessage = err.error?.message || 'Failed to update profile.';
      }
    });
  }
}
