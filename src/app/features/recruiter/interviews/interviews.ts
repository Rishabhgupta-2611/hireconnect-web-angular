import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Interview } from '../../../core/services/interview';
import { InterviewMode, InterviewRequest, InterviewResponse, InterviewStatus } from '../../../core/models/interview.model';
import { Application } from '../../../core/services/application';
import { ApplicationResponse } from '../../../core/models/application.model';
import { UserDisplayService } from '../../../core/services/user-display';

@Component({
  selector: 'app-interviews',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, NgIf, NgFor, NgClass, DatePipe, RouterLink],
  templateUrl: './interviews.html',
  styleUrl: './interviews.scss',
})
export class Interviews implements OnInit {
  private fb = inject(FormBuilder);
  private interviewService = inject(Interview);
  private applicationService = inject(Application);
  private route = inject(ActivatedRoute);
  userDisplay = inject(UserDisplayService);

  interviews: InterviewResponse[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  InterviewMode = InterviewMode;
  InterviewStatus = InterviewStatus;

  /** Controls visibility of the scheduling form */
  showScheduleForm = false;

  isScheduling = false;
  scheduleForm: FormGroup = this.fb.group({
    applicationId: ['', Validators.required],
    scheduledAt: ['', Validators.required],
    mode: [InterviewMode.ONLINE, Validators.required],
    meetingLink: [''],
    location: [''],
    notes: ['']
  });

  /** Eligible applications for the dropdown (Issue 4 fix) */
  eligibleApplications: ApplicationResponse[] = [];
  isLoadingApplications = false;

  /** Split date/time for schedule form (Issue 5: consistent with reschedule) */
  scheduleDate = '';
  scheduleTime = '';

  // Reschedule state
  rescheduleId: string | null = null;
  rescheduleDate = '';
  rescheduleTime = '';
  rescheduleError = '';

  ngOnInit(): void {
    this.loadInterviews();
    this.loadEligibleApplications();
    this.userDisplay.loadAll().subscribe();

    // Auto-prefill applicationId from query params (from Schedule Interview button)
    this.route.queryParams.subscribe(params => {
      if (params['applicationId']) {
        this.scheduleForm.patchValue({ applicationId: params['applicationId'] });
        this.showScheduleForm = true;
      }
    });
  }

  toggleScheduleForm(): void {
    this.showScheduleForm = !this.showScheduleForm;
  }

  /** Combine split date + time into the form's scheduledAt value */
  updateScheduledAt(): void {
    if (this.scheduleDate && this.scheduleTime) {
      this.scheduleForm.patchValue({
        scheduledAt: `${this.scheduleDate}T${this.scheduleTime}`
      });
    } else {
      this.scheduleForm.patchValue({ scheduledAt: '' });
    }
  }

  loadInterviews(): void {
    this.isLoading = true;
    this.interviewService.getMyRecruiterInterviews().subscribe({
      next: (data) => {
        this.interviews = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load interviews.';
        this.isLoading = false;
      }
    });
  }

  /** Issue 4: Load recruiter's applications that are eligible for interview scheduling */
  loadEligibleApplications(): void {
    this.isLoadingApplications = true;
    this.applicationService.getMyRecruiterApplications().subscribe({
      next: (data) => {
        // Show all non-withdrawn/non-rejected applications
        this.eligibleApplications = data.filter(
          a => a.status !== 'WITHDRAWN' && a.status !== 'REJECTED'
        );
        this.isLoadingApplications = false;
      },
      error: () => {
        this.eligibleApplications = [];
        this.isLoadingApplications = false;
      }
    });
  }

  /** Get human-readable label for an application */
  getApplicationLabel(app: ApplicationResponse): string {
    const candidateName = this.userDisplay.getCandidateName(app.candidateId);
    const jobTitle = app.jobTitle || `Job #${app.jobId}`;
    const dateStr = new Date(app.appliedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${candidateName} — ${jobTitle} — Applied ${dateStr}`;
  }

  /** Get candidate name preview for the currently selected application */
  get selectedApplicationPreview(): string {
    const selectedId = this.scheduleForm.get('applicationId')?.value;
    if (!selectedId) return '';
    const app = this.eligibleApplications.find(a => a.applicationId === selectedId);
    if (!app) return '';
    const candidateName = this.userDisplay.getCandidateName(app.candidateId);
    const jobTitle = app.jobTitle || `Job #${app.jobId}`;
    return `${candidateName} • ${jobTitle} • Status: ${app.status}`;
  }

  markCompleted(id: string): void {
    if (!confirm('Mark this interview as completed?')) return;
    this.interviewService.completeInterview(id).subscribe({
      next: () => {
        this.successMessage = 'Interview marked as completed.';
        this.errorMessage = '';
        this.loadInterviews();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to mark interview as completed.';
        this.successMessage = '';
      }
    });
  }

  cancelInterview(id: string): void {
    if (!confirm('Cancel this interview?')) return;
    this.interviewService.cancelInterview(id).subscribe({
      next: () => {
        this.successMessage = 'Interview cancelled.';
        this.errorMessage = '';
        this.loadInterviews();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to cancel interview.';
        this.successMessage = '';
      }
    });
  }

  // ── Reschedule with date/time picker ──────────────────────────────────────

  openReschedule(id: string): void {
    this.rescheduleId = id;
    this.rescheduleDate = '';
    this.rescheduleTime = '';
    this.rescheduleError = '';
  }

  cancelReschedule(): void {
    this.rescheduleId = null;
    this.rescheduleDate = '';
    this.rescheduleTime = '';
    this.rescheduleError = '';
  }

  submitReschedule(): void {
    if (!this.rescheduleDate || !this.rescheduleTime) {
      this.rescheduleError = 'Please select both date and time.';
      return;
    }
    const newScheduledAt = `${this.rescheduleDate}T${this.rescheduleTime}`;
    const now = new Date().toISOString().slice(0, 16);
    if (newScheduledAt < now) {
      this.rescheduleError = 'Cannot schedule in the past.';
      return;
    }
    this.interviewService.rescheduleInterview(this.rescheduleId!, newScheduledAt).subscribe({
      next: () => {
        this.successMessage = 'Interview rescheduled.';
        this.errorMessage = '';
        this.cancelReschedule();
        this.loadInterviews();
      },
      error: (err) => {
        this.rescheduleError = err.error?.message || 'Failed to reschedule interview.';
      }
    });
  }

  get todayMin(): string {
    return new Date().toISOString().split('T')[0];
  }

  // ── Feedback ──────────────────────────────────────────────────────────────

  addFeedback(id: string): void {
    const feedback = prompt('Enter feedback for completed interview:', '');
    if (!feedback || !feedback.trim()) return;
    this.interviewService.updateFeedback(id, feedback.trim()).subscribe({
      next: () => {
        this.successMessage = 'Feedback added successfully.';
        this.errorMessage = '';
        this.loadInterviews();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to add feedback.';
        this.successMessage = '';
      }
    });
  }

  onSchedule(): void {
    if (this.scheduleForm.invalid) return;
    this.isScheduling = true;

    const v = this.scheduleForm.value;
    const payload: InterviewRequest = {
      applicationId: String(v.applicationId).trim(),
      scheduledAt: String(v.scheduledAt),
      mode: v.mode as InterviewMode,
      meetingLink: v.meetingLink ? String(v.meetingLink).trim() : undefined,
      location: v.location ? String(v.location).trim() : undefined,
      notes: v.notes ? String(v.notes).trim() : undefined
    };

    this.interviewService.scheduleInterview(payload).subscribe({
      next: () => {
        this.isScheduling = false;
        this.scheduleForm.reset({ mode: InterviewMode.ONLINE });
        this.showScheduleForm = false;
        this.successMessage = 'Interview scheduled successfully! Application status updated to INTERVIEW_SCHEDULED.';
        this.errorMessage = '';
        this.loadInterviews();
        this.loadEligibleApplications(); // refresh eligibility
      },
      error: (err) => {
        this.isScheduling = false;
        this.errorMessage = err.error?.message || 'Failed to schedule interview.';
        this.successMessage = '';
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'SCHEDULED': return 'bg-primary';
      case 'CONFIRMED': return 'bg-success';
      case 'RESCHEDULED': return 'bg-info text-dark';
      case 'COMPLETED': return 'bg-dark';
      case 'CANCELLED': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }
}
