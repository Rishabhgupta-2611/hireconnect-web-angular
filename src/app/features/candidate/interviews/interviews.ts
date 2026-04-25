import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Interview } from '../../../core/services/interview';
import { InterviewResponse, InterviewStatus } from '../../../core/models/interview.model';

@Component({
  selector: 'app-interviews',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink],
  templateUrl: './interviews.html',
  styleUrl: './interviews.scss',
})
export class Interviews implements OnInit {
  private interviewService = inject(Interview);

  interviews: InterviewResponse[] = [];
  isLoading = true;
  errorMessage = '';
  InterviewStatus = InterviewStatus;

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
    this.interviewService.confirmInterview(id).subscribe({
      next: () => this.loadInterviews(),
      error: (err) => alert('Failed to confirm interview.')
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

  cancelInterview(id: string): void {
    if (!confirm('Cancel this interview?')) return;
    this.interviewService.cancelInterview(id).subscribe({
      next: () => this.loadInterviews(),
      error: (err) => alert(err.error?.message || 'Failed to cancel interview.')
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
