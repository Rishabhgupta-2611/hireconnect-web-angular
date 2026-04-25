import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { SubscriptionService } from '../../../core/services/subscription';
import { SubscriptionResponse } from '../../../core/models/recruiter.model';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe],
  templateUrl: './subscriptions.html',
  styleUrl: './subscriptions.scss',
})
export class Subscriptions implements OnInit {
  private subscriptionService = inject(SubscriptionService);

  subscriptions: SubscriptionResponse[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.subscriptionService.getAllSubscriptions().subscribe({
      next: (data) => {
        this.subscriptions = data;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load platform subscriptions.';
        this.isLoading = false;
      }
    });
  }
}
