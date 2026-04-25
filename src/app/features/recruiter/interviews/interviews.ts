import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { Interview } from '../../../core/services/interview';
import { InterviewMode, InterviewRequest, InterviewResponse, InterviewStatus } from '../../../core/models/interview.model';

@Component({
  selector: 'app-interviews',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, NgFor, DatePipe],
  templateUrl: './interviews.html',
  styleUrl: './interviews.scss',
})
export class Interviews implements OnInit {
  private fb = inject(FormBuilder);
  private interviewService = inject(Interview);

  interviews: InterviewResponse[] = [];
  isLoading = true;
  errorMessage = '';
  InterviewMode = InterviewMode;
  InterviewStatus = InterviewStatus;

  isScheduling = false;
  scheduleForm: FormGroup = this.fb.group({
    applicationId: ['', Validators.required],
    scheduledAt: ['', Validators.required],
    mode: [InterviewMode.ONLINE, Validators.required],
    meetingLink: [''],
    location: [''],
    notes: ['']
  });

  ngOnInit(): void {
    this.loadInterviews();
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

  updateStatus(id: string, status: string): void {
    if (!confirm(`Mark interview as ${status}?`)) return;
    this.interviewService.updateInterviewStatus(id, status as InterviewStatus).subscribe({
      next: () => this.loadInterviews(),
      error: () => alert('Failed to update status.')
    });
  }

  cancelInterview(id: string): void {
    if (!confirm('Cancel this interview?')) return;
    this.interviewService.cancelInterview(id).subscribe({
      next: () => this.loadInterviews(),
      error: (err) => alert(err.error?.message || 'Failed to cancel interview.')
    });
  }

  rescheduleInterview(id: string): void {
    const newScheduledAt = prompt('Enter new scheduledAt (YYYY-MM-DDTHH:mm)', '');
    if (!newScheduledAt) return;
    this.interviewService.rescheduleInterview(id, newScheduledAt).subscribe({
      next: () => this.loadInterviews(),
      error: (err) => alert(err.error?.message || 'Failed to reschedule interview.')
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
        this.scheduleForm.reset();
        this.loadInterviews();
        alert('Interview scheduled successfully!');
      },
      error: (err) => {
        this.isScheduling = false;
        alert(err.error?.message || 'Failed to schedule interview.');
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
