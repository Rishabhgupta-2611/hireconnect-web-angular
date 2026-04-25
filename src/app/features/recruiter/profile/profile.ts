import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Recruiter } from '../../../core/services/recruiter';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private recruiterService = inject(Recruiter);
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
    companyName: ['', Validators.required],
    website: [''],
    companySize: [''],
    industry: [''],
    officeLocation: ['']
  });

  ngOnInit(): void {
    this.recruiterService.getMyProfile().subscribe({
      next: (res) => {
        if (res.recruiterProfile) {
          this.userId = res.recruiterProfile.userId || '';
          this.profileForm.patchValue(res.recruiterProfile);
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

    const requestData = this.profileForm.getRawValue();

    this.recruiterService.updateProfile(this.userId, requestData).subscribe({
      next: (res) => {
        this.isSaving = false;
        this.successMessage = 'Company Profile updated successfully!';
      },
      error: (err) => {
        this.isSaving = false;
        this.errorMessage = err.error?.message || 'Failed to update profile.';
      }
    });
  }
}
