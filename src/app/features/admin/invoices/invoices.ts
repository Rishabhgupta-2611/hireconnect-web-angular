import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, CurrencyPipe, DatePipe } from '@angular/common';
import { SubscriptionService } from '../../../core/services/subscription';
import { InvoiceResponse } from '../../../core/models/recruiter.model';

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
    this.subscriptionService.getAllInvoices().subscribe({
      next: (data) => {
        this.invoices = data;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load platform invoices.';
        this.isLoading = false;
      }
    });
  }
}
