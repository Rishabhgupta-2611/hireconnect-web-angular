import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubscriptionService } from '../../../core/services/subscription';
import { 
  PaymentMode, 
  SubscriptionPlan, 
  SubscriptionPlanResponse, 
  SubscriptionResponse,
  SubscriptionRequest,
  RenewSubscriptionRequest,
  SubscriptionStatus
} from '../../../core/models/subscription.model';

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
  subscriptionHistory: SubscriptionResponse[] = [];
  
  isLoadingPlans = true;
  isLoadingSub = true;
  isLoadingHistory = true;
  isSubscribing = false;
  actionError = '';

  selectedPaymentMode: PaymentMode = PaymentMode.CARD;
  
  // Expose enums to template
  PaymentMode = PaymentMode;
  SubscriptionStatus = SubscriptionStatus;

  ngOnInit(): void {
    this.loadPlans();
    this.loadCurrentSubscription();
    this.loadSubscriptionHistory();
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

  loadSubscriptionHistory(): void {
    this.subscriptionService.getMySubscriptionHistory().subscribe({
      next: (data) => {
        this.subscriptionHistory = data;
        this.isLoadingHistory = false;
      },
      error: () => {
        this.subscriptionHistory = [];
        this.isLoadingHistory = false;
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
    const request: SubscriptionRequest = plan === SubscriptionPlan.FREE ? { plan } : { plan, paymentMode: this.selectedPaymentMode };
    this.subscriptionService.subscribe(request).subscribe({
      next: () => {
        this.isSubscribing = false;
        this.actionError = '';
        alert('Subscription successful!');
        this.loadCurrentSubscription();
        this.loadSubscriptionHistory();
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
    const request: SubscriptionRequest = plan === SubscriptionPlan.FREE ? { plan } : { plan, paymentMode: this.selectedPaymentMode };
    this.subscriptionService.changePlan(this.currentSub.subscriptionId, request).subscribe({
      next: () => {
        this.isSubscribing = false;
        this.actionError = '';
        this.loadCurrentSubscription();
        this.loadSubscriptionHistory();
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
        this.loadSubscriptionHistory();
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
    const request: RenewSubscriptionRequest = this.currentSub.plan === SubscriptionPlan.FREE ? {} : { paymentMode: this.selectedPaymentMode };
    this.subscriptionService.renewSubscription(this.currentSub.subscriptionId, request).subscribe({
      next: () => {
        this.isSubscribing = false;
        this.actionError = '';
        this.loadCurrentSubscription();
        this.loadSubscriptionHistory();
      },
      error: (err) => {
        this.isSubscribing = false;
        this.actionError = err.error?.message || 'Failed to renew subscription.';
      }
    });
  }

  getStatusBadgeClass(status: SubscriptionStatus): string {
    switch (status) {
      case SubscriptionStatus.ACTIVE:
        return 'bg-success';
      case SubscriptionStatus.CANCELLED:
        return 'bg-warning';
      case SubscriptionStatus.EXPIRED:
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }
}
