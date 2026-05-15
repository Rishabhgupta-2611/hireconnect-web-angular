import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import {
  InvoiceResponse,
  PaymentMode,
  SubscriptionPlan,
  SubscriptionPlanResponse,
  SubscriptionResponse,
  SubscriptionRequest,
  RenewSubscriptionRequest
} from '../models/subscription.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private api = inject(Api);

  // Subscription endpoints
  getPlans(): Observable<SubscriptionPlanResponse[]> {
    return this.api.get<SubscriptionPlanResponse[]>('/subscriptions/plans');
  }

  subscribe(request: SubscriptionRequest): Observable<SubscriptionResponse> {
    return this.api.post<SubscriptionResponse>('/subscriptions', request);
  }

  getMySubscription(): Observable<SubscriptionResponse> {
    return this.api.get<SubscriptionResponse>('/subscriptions/me');
  }

  getMySubscriptionHistory(): Observable<SubscriptionResponse[]> {
    return this.api.get<SubscriptionResponse[]>('/subscriptions/me/history');
  }

  getSubscriptionById(subscriptionId: number): Observable<SubscriptionResponse> {
    return this.api.get<SubscriptionResponse>(`/subscriptions/${subscriptionId}`);
  }

  getSubscriptionsByRecruiter(recruiterId: string): Observable<SubscriptionResponse[]> {
    return this.api.get<SubscriptionResponse[]>(`/subscriptions/recruiter/${recruiterId}`);
  }

  getCurrentSubscriptionByRecruiter(recruiterId: string): Observable<SubscriptionResponse> {
    return this.api.get<SubscriptionResponse>(`/subscriptions/recruiter/${recruiterId}/current`);
  }

  changePlan(subscriptionId: number, request: SubscriptionRequest): Observable<SubscriptionResponse> {
    return this.api.patch<SubscriptionResponse>(`/subscriptions/${subscriptionId}/plan`, request);
  }

  cancelSubscription(subscriptionId: number): Observable<SubscriptionResponse> {
    return this.api.patch<SubscriptionResponse>(`/subscriptions/${subscriptionId}/cancel`, {});
  }

  renewSubscription(subscriptionId: number, request?: RenewSubscriptionRequest): Observable<SubscriptionResponse> {
    return this.api.patch<SubscriptionResponse>(`/subscriptions/${subscriptionId}/renew`, request || {});
  }

  // Admin subscription endpoints
  getAllSubscriptions(): Observable<SubscriptionResponse[]> {
    return this.api.get<SubscriptionResponse[]>('/subscriptions');
  }

  // Invoice endpoints
  getMyInvoices(): Observable<InvoiceResponse[]> {
    return this.api.get<InvoiceResponse[]>('/invoices/me');
  }

  getInvoiceById(invoiceId: number): Observable<InvoiceResponse> {
    return this.api.get<InvoiceResponse>(`/invoices/${invoiceId}`);
  }

  getInvoicesByRecruiter(recruiterId: string): Observable<InvoiceResponse[]> {
    return this.api.get<InvoiceResponse[]>(`/invoices/recruiter/${recruiterId}`);
  }

  // Admin invoice endpoints
  getAllInvoices(): Observable<InvoiceResponse[]> {
    return this.api.get<InvoiceResponse[]>('/invoices');
  }
}
