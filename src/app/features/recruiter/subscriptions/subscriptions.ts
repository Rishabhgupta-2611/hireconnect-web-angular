import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubscriptionService } from '../../../core/services/subscription';
import { PaymentMode, SubscriptionPlan, SubscriptionPlanResponse, SubscriptionResponse } from '../../../core/models/recruiter.model';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [NgIf, NgFor, CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './subscriptions.html',
  styleUrl: './subscriptions.scss',
})
export class Subscriptions implements OnInit {
  private subscriptionService = inject(SubscriptionService);

  plans: SubscriptionPlanResponse[] = [];
  currentSub: SubscriptionResponse | null = null;
  
  isLoadingPlans = true;
  isLoadingSub = true;
  isSubscribing = false;
  actionError = '';

  selectedPaymentMode: PaymentMode = 'CARD';

  ngOnInit(): void {
    this.loadPlans();
    this.loadCurrentSubscription();
  }

  loadPlans(): void {
    this.subscriptionService.getPlans().subscribe({
      next: (data) => {
        this.plans = data;
        this.isLoadingPlans = false;
      },
      error: () => this.isLoadingPlans = false
    });
  }

  loadCurrentSubscription(): void {
    this.subscriptionService.getMySubscription().subscribe({
      next: (data) => {
        this.currentSub = data;
        this.isLoadingSub = false;
      },
      error: () => {
        this.currentSub = null;
        this.isLoadingSub = false;
      }
    });
  }

  canManageCurrentSubscription(): boolean {
    return !!this.currentSub && (this.currentSub.status === 'ACTIVE' || this.currentSub.status === 'CANCELLED' || this.currentSub.status === 'EXPIRED');
  }

  subscribe(plan: SubscriptionPlan): void {
    if (!confirm('Proceed to subscribe to this plan?')) {
      return;
    }
    this.isSubscribing = true;
    const payload = plan === 'FREE' ? { plan } : { plan, paymentMode: this.selectedPaymentMode };
    this.subscriptionService.subscribe(payload).subscribe({
      next: () => {
        this.isSubscribing = false;
        this.actionError = '';
        alert('Subscription successful!');
        this.loadCurrentSubscription();
      },
      error: (err) => {
        this.isSubscribing = false;
        this.actionError = err.error?.message || 'Failed to subscribe.';
      }
    });
  }

  changePlan(plan: SubscriptionPlan): void {
    if (!this.currentSub) {
      return;
    }
    if (!confirm('Change your current plan?')) {
      return;
    }
    this.isSubscribing = true;
    const payload = plan === 'FREE' ? { plan } : { plan, paymentMode: this.selectedPaymentMode };
    this.subscriptionService.changePlan(this.currentSub.subscriptionId, payload).subscribe({
      next: () => {
        this.isSubscribing = false;
        this.actionError = '';
        this.loadCurrentSubscription();
      },
      error: (err) => {
        this.isSubscribing = false;
        this.actionError = err.error?.message || 'Failed to change plan.';
      }
    });
  }

  cancelCurrentSubscription(): void {
    if (!this.currentSub || !confirm('Cancel your active subscription?')) {
      return;
    }
    this.isSubscribing = true;
    this.subscriptionService.cancelSubscription(this.currentSub.subscriptionId).subscribe({
      next: () => {
        this.isSubscribing = false;
        this.actionError = '';
        this.loadCurrentSubscription();
      },
      error: (err) => {
        this.isSubscribing = false;
        this.actionError = err.error?.message || 'Failed to cancel subscription.';
      }
    });
  }

  renewCurrentSubscription(): void {
    if (!this.currentSub) {
      return;
    }
    this.isSubscribing = true;
    const paymentMode = this.currentSub.plan === 'FREE' ? undefined : this.selectedPaymentMode;
    this.subscriptionService.renewSubscription(this.currentSub.subscriptionId, paymentMode).subscribe({
      next: () => {
        this.isSubscribing = false;
        this.actionError = '';
        this.loadCurrentSubscription();
      },
      error: (err) => {
        this.isSubscribing = false;
        this.actionError = err.error?.message || 'Failed to renew subscription.';
      }
    });
  }
}
