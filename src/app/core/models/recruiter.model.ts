export interface RecruiterProfileResponse {
  profileId: string;
  userId: string;
  role: string;
  fullName: string;
  email: string;
  mobile: string;
  companyName: string;
  companySize: string;
  industry: string;
  website: string;
  officeLocation: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecruiterProfileRequest {
  fullName: string;
  email: string;
  mobile: string;
  companyName: string;
  companySize: string;
  industry: string;
  website: string;
  officeLocation: string;
}

export interface AnalyticsSummary {
  recruiterId?: string;
  totalJobs: number;
  openJobs: number;
  closedJobs: number;
  pausedJobs: number;
  totalApplications: number;
  appliedCount: number;
  shortlistedCount: number;
  interviewScheduledCount: number;
  offeredCount: number;
  rejectedCount: number;
  withdrawnCount: number;
  avgTimeToHireDays?: number;
  viewToApplyRatio?: number;
  topJobCategories?: Record<string, number>;
  from?: string;
  to?: string;
  generatedAt?: string;
}

export interface JobAnalyticsResponse {
  jobId: number;
  title: string;
  category: string;
  status: string;
  viewCount: number;
  totalApplications: number;
  appliedCount: number;
  shortlistedCount: number;
  interviewScheduledCount: number;
  offeredCount: number;
  rejectedCount: number;
  withdrawnCount: number;
  avgTimeToHireDays?: number;
  viewToApplyRatio?: number;
  from?: string;
  to?: string;
  generatedAt?: string;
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
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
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

export type SubscriptionPlan = 'FREE' | 'PROFESSIONAL' | 'ENTERPRISE';
export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
export type PaymentMode = 'UPI' | 'CARD' | 'WALLET';
export type PaymentStatus = 'COMPLETED' | 'FAILED' | 'CANCELLED';
