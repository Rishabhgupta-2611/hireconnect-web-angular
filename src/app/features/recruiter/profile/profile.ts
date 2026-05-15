import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { ProfileService } from '../../../core/services/profile';
import { RecruiterProfileService } from '../../../core/services/recruiter-profile';
import { ProfileEnvelopeResponse } from '../../../core/models/candidate.model';
import { RecruiterProfileResponse, RecruiterProfileRequest } from '../../../core/models/recruiter.model';
import { TokenStorage } from '../../../core/services/token-storage';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private profileService = inject(ProfileService);
  private recruiterProfileService = inject(RecruiterProfileService);
  private fb = inject(FormBuilder);
  private tokenStorage = inject(TokenStorage);

  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  userId = '';
  profileExists = false;

  profileForm: FormGroup = this.fb.group({
    fullName: ['', Validators.required],
    email: [{value: '', disabled: true}],
    mobile: ['', [Validators.required, Validators.pattern('^[6-9]\\d{9}$')]],
    companyName: ['', Validators.required],
    website: [''],
    companySize: [''],
    industry: [''],
    officeLocation: ['']
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  private loadProfile(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.profileService.getMyProfile().subscribe({
      next: (res: ProfileEnvelopeResponse) => {
        if (res.recruiterProfile) {
          this.profileExists = true;
          this.userId = res.recruiterProfile.userId || '';
          this.profileForm.patchValue(res.recruiterProfile);
        } else {
          this.profileExists = false;
          const email = this.tokenStorage.getEmail();
          if (email) {
            this.profileForm.patchValue({ email });
          }
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        if (err.status === 404) {
          this.profileExists = false;
          const email = this.tokenStorage.getEmail();
          if (email) {
            this.profileForm.patchValue({ email });
          }
        } else {
          this.errorMessage = 'Failed to load profile.';
        }
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const requestData = this.profileForm.getRawValue() as RecruiterProfileRequest;

    if (this.profileExists && this.userId) {
      this.recruiterProfileService.updateProfile(this.userId, requestData).subscribe({
        next: (res: RecruiterProfileResponse) => {
          this.isSaving = false;
          this.successMessage = 'Company Profile updated successfully!';
        },
        error: (err: any) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to update profile.';
        }
      });
    } else {
      this.recruiterProfileService.createProfile(requestData).subscribe({
        next: (res: RecruiterProfileResponse) => {
          this.isSaving = false;
          this.successMessage = 'Company Profile created successfully!';
          this.profileExists = true;
          this.userId = res.userId;
          this.loadProfile();
        },
        error: (err: any) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to create profile.';
        }
      });
    }
  }

  deleteProfile(): void {
    if (!this.userId || !confirm('Are you sure you want to delete your company profile? This action cannot be undone.')) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.recruiterProfileService.deleteProfile(this.userId).subscribe({
      next: () => {
        this.isSaving = false;
        this.successMessage = 'Company Profile deleted successfully!';
        this.profileExists = false;
        this.userId = '';
        this.profileForm.reset();
      },
      error: (err: any) => {
        this.isSaving = false;
        this.errorMessage = err.error?.message || 'Failed to delete profile.';
      }
    });
  }
}
