import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import {
  InvoiceResponse,
  PaymentMode,
  SubscriptionPlan,
  SubscriptionPlanResponse,
  SubscriptionResponse
} from '../models/recruiter.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private api = inject(Api);

  getPlans(): Observable<SubscriptionPlanResponse[]> {
    return this.api.get<SubscriptionPlanResponse[]>('/subscriptions/plans');
  }

  getMySubscription(): Observable<SubscriptionResponse> {
    return this.api.get<SubscriptionResponse>('/subscriptions/me');
  }

  subscribe(payload: { plan: SubscriptionPlan; paymentMode?: PaymentMode }): Observable<SubscriptionResponse> {
    return this.api.post<SubscriptionResponse>('/subscriptions', payload);
  }

  changePlan(subscriptionId: number, payload: { plan: SubscriptionPlan; paymentMode?: PaymentMode }): Observable<SubscriptionResponse> {
    return this.api.patch<SubscriptionResponse>(`/subscriptions/${subscriptionId}/plan`, payload);
  }

  cancelSubscription(subscriptionId: number): Observable<SubscriptionResponse> {
    return this.api.patch<SubscriptionResponse>(`/subscriptions/${subscriptionId}/cancel`, {});
  }

  renewSubscription(subscriptionId: number, paymentMode?: PaymentMode): Observable<SubscriptionResponse> {
    const payload = paymentMode ? { paymentMode } : {};
    return this.api.patch<SubscriptionResponse>(`/subscriptions/${subscriptionId}/renew`, payload);
  }

  getMyInvoices(): Observable<InvoiceResponse[]> {
    return this.api.get<InvoiceResponse[]>('/invoices/me');
  }

  getAllSubscriptions(): Observable<SubscriptionResponse[]> {
    return this.api.get<SubscriptionResponse[]>('/subscriptions');
  }

  getAllInvoices(): Observable<InvoiceResponse[]> {
    return this.api.get<InvoiceResponse[]>('/invoices');
  }
}
