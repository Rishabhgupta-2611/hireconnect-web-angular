import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Interview } from '../../../core/services/interview';
import { InterviewResponse, InterviewStatus } from '../../../core/models/interview.model';

@Component({
  selector: 'app-interviews',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, FormsModule, RouterLink],
  templateUrl: './interviews.html',
  styleUrl: './interviews.scss',
})
export class Interviews implements OnInit {
  private interviewService = inject(Interview);

  interviews: InterviewResponse[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  InterviewStatus = InterviewStatus;

  // Reschedule state
  rescheduleId: string | null = null;
  rescheduleDate = '';
  rescheduleTime = '';
  rescheduleError = '';

  ngOnInit(): void {
    this.loadInterviews();
  }

  loadInterviews(): void {
    this.interviewService.getMyInterviews().subscribe({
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

  confirmInterview(id: string): void {
    if (!confirm('Confirm this interview?')) return;
    this.interviewService.confirmInterview(id).subscribe({
      next: () => {
        this.successMessage = 'Interview confirmed successfully.';
        this.errorMessage = '';
        this.loadInterviews();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to confirm interview.';
        this.successMessage = '';
      }
    });
  }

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
        this.successMessage = 'Interview rescheduled successfully.';
        this.errorMessage = '';
        this.cancelReschedule();
        this.loadInterviews();
      },
      error: (err) => {
        this.rescheduleError = err.error?.message || 'Failed to reschedule interview.';
      }
    });
  }

  cancelInterview(id: string): void {
    if (!confirm('Cancel this interview?')) return;
    this.interviewService.cancelInterview(id).subscribe({
      next: () => {
        this.successMessage = 'Interview cancelled successfully.';
        this.errorMessage = '';
        this.loadInterviews();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to cancel interview.';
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

  get todayMin(): string {
    return new Date().toISOString().split('T')[0];
  }
}
