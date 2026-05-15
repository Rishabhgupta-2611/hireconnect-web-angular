import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormArray } from '@angular/forms';
import { NgIf, NgFor } from '@angular/common';
import { ProfileService } from '../../../core/services/profile';
import { CandidateProfileService } from '../../../core/services/candidate-profile';
import { ResumeService } from '../../../core/services/resume';
import { ProfileEnvelopeResponse, CandidateProfileResponse, CandidateProfileRequest, AddressDto, ResumeUploadResponse, ResumeParseResponse } from '../../../core/models/candidate.model';
import { TokenStorage } from '../../../core/services/token-storage';
import { getResumeUrl } from '../../../core/utils/resume-url';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, NgFor],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private profileService = inject(ProfileService);
  private candidateProfileService = inject(CandidateProfileService);
  private resumeService = inject(ResumeService);
  private fb = inject(FormBuilder);
  private tokenStorage = inject(TokenStorage);

  isLoading = true;
  isSaving = false;
  isUploadingResume = false;
  isParsingResume = false;
  errorMessage = '';
  successMessage = '';
  resumeMessage = '';
  userId = '';
  profileExists = false;
  selectedResumeFile: File | null = null;
  parsedResumeData: ResumeParseResponse | null = null;

  // FIX 1: plain component properties instead of phantom form controls
  currentResumeUrl = '';
  currentResumeName = '';

  profileForm: FormGroup = this.fb.group({
    fullName: ['', Validators.required],
    email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
    mobile: ['', [Validators.required, Validators.pattern('^[6-9]\\d{9}$')]],
    location: [''],
    bio: [''],
    experience: [0, Validators.min(0)],
    skills: this.fb.array([]),
    addresses: this.fb.array([])
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  // FIX 2: extracted to a named method — calling ngOnInit() directly is an anti-pattern
  // because Angular lifecycle hooks are meant to be called by the framework only
  private loadProfile(): void {
    this.isLoading = true;
    this.profileService.getMyProfile().subscribe({
      next: (res: ProfileEnvelopeResponse) => {
        if (res.candidateProfile) {
          this.profileExists = true;
          this.userId = res.candidateProfile.userId || '';
          this.profileForm.patchValue(res.candidateProfile);

          // FIX 1: populate resume properties from the loaded profile
          this.currentResumeUrl = res.candidateProfile.resumeUrl ?? '';
          this.currentResumeName = res.candidateProfile.resumeName ?? '';

          const skillsArray = this.profileForm.get('skills') as FormArray;
          skillsArray.clear();
          (res.candidateProfile.skills ?? []).forEach(skill => {
            skillsArray.push(this.fb.control(skill));
          });

          const addressesArray = this.profileForm.get('addresses') as FormArray;
          addressesArray.clear();
          (res.candidateProfile.addresses ?? []).forEach(address => {
            addressesArray.push(this.createAddressGroup(address));
          });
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
    this.profileExists = false;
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

    const requestData = this.profileForm.getRawValue() as CandidateProfileRequest;

    if (this.profileExists && this.userId) {
      this.candidateProfileService.updateProfile(this.userId, requestData).subscribe({
        next: () => {
          this.isSaving = false;
          this.successMessage = 'Profile updated successfully!';
        },
        error: (err: any) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to update profile.';
        }
      });
    } else {
      this.candidateProfileService.createProfile(requestData).subscribe({
        next: (res: CandidateProfileResponse) => {
          this.isSaving = false;
          this.successMessage = 'Profile created successfully!';
          this.profileExists = true;
          this.userId = res.userId;
          this.loadProfile(); // FIX 2: call the named method, not ngOnInit()
        },
        error: (err: any) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to create profile.';
        }
      });
    }
  }

  deleteProfile(): void {
    if (!this.userId || !confirm('Are you sure you want to delete your profile? This action cannot be undone.')) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.candidateProfileService.deleteProfile(this.userId).subscribe({
      next: () => {
        this.isSaving = false;
        this.successMessage = 'Profile deleted successfully!';
        this.profileExists = false;
        this.userId = '';
        this.currentResumeUrl = '';   // FIX 1: clear resume on delete
        this.currentResumeName = '';
        this.profileForm.reset();
      },
      error: (err: any) => {
        this.isSaving = false;
        this.errorMessage = err.error?.message || 'Failed to delete profile.';
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        this.resumeMessage = 'Invalid file type. Only PDF format is allowed.';
        this.selectedResumeFile = null;
        input.value = '';
        return;
      }
      
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        this.resumeMessage = 'File is too large. Maximum allowed size is 5MB.';
        this.selectedResumeFile = null;
        input.value = '';
        return;
      }

      this.selectedResumeFile = file;
      this.resumeMessage = '';
    }
  }

  uploadResume(): void {
    if (!this.selectedResumeFile) {
      this.resumeMessage = 'Please select a file first.';
      return;
    }

    this.isUploadingResume = true;
    this.resumeMessage = '';

    this.resumeService.uploadResume(this.selectedResumeFile).subscribe({
      next: (res: ResumeUploadResponse) => {
        this.isUploadingResume = false;
        this.resumeMessage = 'Resume uploaded successfully!';
        // FIX 1: update component properties, not phantom form controls
        this.currentResumeUrl = res.resumeUrl;
        this.currentResumeName = res.resumeName;
        this.selectedResumeFile = null;
      },
      error: (err: any) => {
        this.isUploadingResume = false;
        this.resumeMessage = err.error?.message || 'Failed to upload resume.';
      }
    });
  }

  viewResume(): void {
    if (this.currentResumeUrl) {
      window.open(getResumeUrl(this.currentResumeUrl), '_blank');
    }
  }

  parseResume(): void {
    if (!this.selectedResumeFile) {
      this.resumeMessage = 'Please select a file first.';
      return;
    }

    this.isParsingResume = true;
    this.resumeMessage = '';

    this.resumeService.parseResume(this.selectedResumeFile).subscribe({
      next: (res: ResumeParseResponse) => {
        this.isParsingResume = false;
        this.parsedResumeData = res;
        this.resumeMessage = 'Resume parsed successfully!';

        // FIX 3: do NOT auto-fill email from the parsed resume —
        // email is locked to the authenticated user and cannot be changed.
        // Auto-filling it would silently send the wrong email on the next save
        // because getRawValue() includes disabled controls.
        this.profileForm.patchValue({
          fullName: res.fullName,
          mobile: res.phone
        });

        const skillsArray = this.profileForm.get('skills') as FormArray;
        skillsArray.clear();
        (res.skills ?? []).forEach(skill => {
          skillsArray.push(this.fb.control(skill));
        });
      },
      error: (err: any) => {
        this.isParsingResume = false;
        this.resumeMessage = err.error?.message || 'Failed to parse resume.';
      }
    });
  }

  get skills(): FormArray {
    return this.profileForm.get('skills') as FormArray;
  }

  get addresses(): FormArray {
    return this.profileForm.get('addresses') as FormArray;
  }

  addSkill(): void {
    this.skills.push(this.fb.control('', Validators.required));
  }

  removeSkill(index: number): void {
    this.skills.removeAt(index);
  }

  addAddress(): void {
    this.addresses.push(this.createAddressGroup());
  }

  removeAddress(index: number): void {
    this.addresses.removeAt(index);
  }

  private createAddressGroup(address?: AddressDto): FormGroup {
    return this.fb.group({
      houseNo: [address?.houseNo || '', Validators.required],
      street: [address?.street || '', Validators.required],
      city: [address?.city || '', Validators.required],
      state: [address?.state || '', Validators.required],
      pincode: [address?.pincode || '', [Validators.required, Validators.pattern('^[1-9][0-9]{5}$')]]
    });
  }
}