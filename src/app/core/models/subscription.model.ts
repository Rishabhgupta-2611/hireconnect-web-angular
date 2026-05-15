export enum SubscriptionPlan {
  FREE = 'FREE',
  PROFESSIONAL = 'PROFESSIONAL',
  ENTERPRISE = 'ENTERPRISE'
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}

export enum PaymentMode {
  UPI = 'UPI',
  CARD = 'CARD',
  WALLET = 'WALLET'
}

export enum PaymentStatus {
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export interface SubscriptionRequest {
  plan: SubscriptionPlan;
  paymentMode?: PaymentMode;
}

export interface RenewSubscriptionRequest {
  paymentMode?: PaymentMode;
}

export interface SubscriptionPlanResponse {
  plan: SubscriptionPlan;
  planName: string;
  monthlyPrice: number;
  currency: string;
  billingCycle: string;
  jobPostingLimit: number | null;
  unlimitedJobPosting: boolean;
  features: string[];
}

export interface SubscriptionResponse {
  subscriptionId: number;
  recruiterId: string;
  plan: SubscriptionPlan;
  planName: string;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  amountPaid: number;
  currency: string;
  billingCycle: string;
  jobPostingLimit: number | null;
  unlimitedJobPosting: boolean;
  features: string[];
}

export interface InvoiceResponse {
  invoiceId: number;
  subscriptionId: number;
  recruiterId: string;
  plan: SubscriptionPlan;
  planName: string;
  amount: number;
  currency: string;
  billingCycle: string;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  transactionId: string;
  paymentDate: string;
}
