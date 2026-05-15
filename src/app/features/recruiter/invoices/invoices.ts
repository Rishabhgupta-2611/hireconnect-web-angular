import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, CurrencyPipe, DatePipe } from '@angular/common';
import { SubscriptionService } from '../../../core/services/subscription';
import { InvoiceResponse, PaymentStatus } from '../../../core/models/subscription.model';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [NgIf, NgFor, CurrencyPipe, DatePipe],
  templateUrl: './invoices.html',
  styleUrl: './invoices.scss',
})
export class Invoices implements OnInit {
  private subscriptionService = inject(SubscriptionService);

  invoices: InvoiceResponse[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.subscriptionService.getMyInvoices().subscribe({
      next: (data) => {
        this.invoices = data;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load invoices.';
        this.isLoading = false;
      }
    });
  }

  getPaymentStatusBadgeClass(status: PaymentStatus): string {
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
