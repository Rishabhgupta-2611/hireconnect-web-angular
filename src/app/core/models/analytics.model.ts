export enum JobStatusValue {
  OPEN = 'OPEN',
  PAUSED = 'PAUSED',
  CLOSED = 'CLOSED',
  DELETED = 'DELETED'
}

export enum ApplicationStatusValue {
  APPLIED = 'APPLIED',
  SHORTLISTED = 'SHORTLISTED',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  OFFERED = 'OFFERED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN'
}

export interface AnalyticsFilterRequest {
  from?: string;
  to?: string;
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
  status: JobStatusValue;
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
