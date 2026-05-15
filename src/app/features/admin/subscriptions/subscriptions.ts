import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubscriptionService } from '../../../core/services/subscription';
import { SubscriptionResponse, SubscriptionStatus, InvoiceResponse, PaymentStatus } from '../../../core/models/subscription.model';
import { UserDisplayService } from '../../../core/services/user-display';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, CurrencyPipe, FormsModule],
  templateUrl: './subscriptions.html',
  styleUrl: './subscriptions.scss',
})
export class Subscriptions implements OnInit {
  private subscriptionService = inject(SubscriptionService);
  userDisplay = inject(UserDisplayService);

  subscriptions: SubscriptionResponse[] = [];
  filteredSubscriptions: SubscriptionResponse[] = [];
  invoices: InvoiceResponse[] = [];
  isLoading = true;
  errorMessage = '';

  activeTab: 'subscriptions' | 'invoices' = 'subscriptions';
  
  // Filters
  filterStatus = '';
  filterPlan = '';

  // Revenue Stats
  totalRevenue = 0;
  activeSubscriptionsCount = 0;

  ngOnInit(): void {
    this.userDisplay.loadAll().subscribe(() => this.loadData());
  }

  loadData(): void {
    this.isLoading = true;
    forkJoin({
      subs: this.subscriptionService.getAllSubscriptions(),
      invs: this.subscriptionService.getAllInvoices()
    }).subscribe({
      next: (data) => {
        this.subscriptions = data.subs;
        this.filteredSubscriptions = [...this.subscriptions];
        this.invoices = data.invs;
        
        this.calculateStats();
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load subscription data.';
        this.isLoading = false;
      }
    });
  }

  calculateStats(): void {
    this.activeSubscriptionsCount = this.subscriptions.filter(s => s.status === SubscriptionStatus.ACTIVE).length;
    this.totalRevenue = this.invoices
      .filter(i => i.paymentStatus === PaymentStatus.COMPLETED)
      .reduce((sum, inv) => sum + inv.amount, 0);
  }

  applyFilters(): void {
    this.filteredSubscriptions = this.subscriptions.filter(sub => {
      const matchStatus = this.filterStatus ? sub.status === this.filterStatus : true;
      const matchPlan = this.filterPlan ? sub.plan === this.filterPlan : true;
      return matchStatus && matchPlan;
    });
  }

  setTab(tab: 'subscriptions' | 'invoices'): void {
    this.activeTab = tab;
  }

  getStatusBadgeClass(status: SubscriptionStatus | string): string {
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

  getPaymentStatusBadgeClass(status: PaymentStatus | string): string {
    switch (status) {
      case PaymentStatus.COMPLETED:
        return 'bg-success';
      case PaymentStatus.FAILED:
        return 'bg-danger';
      case PaymentStatus.CANCELLED:
        return 'bg-warning';
      default:
        return 'bg-secondary';
    }
  }
}
