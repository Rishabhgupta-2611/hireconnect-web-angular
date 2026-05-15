import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Interview } from '../../../core/services/interview';
import { InterviewResponse, InterviewStatus } from '../../../core/models/interview.model';
import { UserDisplayService } from '../../../core/services/user-display';

@Component({
  selector: 'app-admin-interviews',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, FormsModule, RouterLink],
  templateUrl: './interviews.html',
  styleUrl: './interviews.scss',
})
export class AdminInterviews implements OnInit {
  private interviewService = inject(Interview);
  userDisplay = inject(UserDisplayService);

  interviews: InterviewResponse[] = [];
  isLoading = true;
  errorMessage = '';

  selectedStatus: string = '';
  startDate: string = '';
  endDate: string = '';

  InterviewStatus = InterviewStatus;

  statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: InterviewStatus.SCHEDULED, label: 'Scheduled' },
    { value: InterviewStatus.CONFIRMED, label: 'Confirmed' },
    { value: InterviewStatus.RESCHEDULED, label: 'Rescheduled' },
    { value: InterviewStatus.COMPLETED, label: 'Completed' },
    { value: InterviewStatus.CANCELLED, label: 'Cancelled' },
  ];

  // Summary stats
  totalCount = 0;
  scheduledCount = 0;
  confirmedCount = 0;
  rescheduledCount = 0;
  completedCount = 0;
  cancelledCount = 0;

  ngOnInit(): void {
    this.userDisplay.loadAll().subscribe(() => this.loadInterviews());
  }

  loadInterviews(): void {
    this.isLoading = true;
    this.errorMessage = '';

    if (this.selectedStatus) {
      this.interviewService.getByStatus(this.selectedStatus as InterviewStatus).subscribe({
        next: (data) => this.handleData(data),
        error: (err) => this.handleError(err)
      });
    } else if (this.startDate && this.endDate) {
      this.interviewService.getByDateRange(this.startDate, this.endDate).subscribe({
        next: (data) => this.handleData(data),
        error: (err) => this.handleError(err)
      });
    } else {
      this.interviewService.getAllAdminInterviews().subscribe({
        next: (data) => this.handleData(data),
        error: (err) => this.handleError(err)
      });
    }
  }

  private handleData(data: InterviewResponse[]): void {
    this.interviews = data;
    this.computeStats(data);
    this.isLoading = false;
  }

  private handleError(err: any): void {
    this.errorMessage = err.error?.message || 'Failed to load interviews.';
    this.isLoading = false;
  }

  private computeStats(data: InterviewResponse[]): void {
    this.totalCount = data.length;
    this.scheduledCount = data.filter(i => i.status === InterviewStatus.SCHEDULED).length;
    this.confirmedCount = data.filter(i => i.status === InterviewStatus.CONFIRMED).length;
    this.rescheduledCount = data.filter(i => i.status === InterviewStatus.RESCHEDULED).length;
    this.completedCount = data.filter(i => i.status === InterviewStatus.COMPLETED).length;
    this.cancelledCount = data.filter(i => i.status === InterviewStatus.CANCELLED).length;
  }

  onFilterChange(): void {
    this.loadInterviews();
  }

  clearFilters(): void {
    this.selectedStatus = '';
    this.startDate = '';
    this.endDate = '';
    this.loadInterviews();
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
