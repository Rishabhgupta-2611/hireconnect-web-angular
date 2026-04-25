export enum InterviewMode {
  ONLINE = 'ONLINE',
  IN_PERSON = 'IN_PERSON',
  PHONE = 'PHONE'
}

export enum InterviewStatus {
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  RESCHEDULED = 'RESCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface InterviewRequest {
  applicationId: string;
  scheduledAt: string;
  mode: InterviewMode;
  meetingLink?: string;
  location?: string;
  notes?: string;
}

export interface RescheduleRequest {
  newScheduledAt: string;
}

export interface StatusUpdateRequest {
  status: InterviewStatus;
}

export interface FeedbackUpdateRequest {
  feedback: string;
}

export interface InterviewResponse {
  interviewId: string;
  applicationId: string;
  candidateId: string;
  recruiterId: string;
  scheduledAt: string;
  mode: InterviewMode;
  meetingLink?: string | null;
  location?: string | null;
  status: InterviewStatus;
  notes?: string | null;
  feedback?: string | null;
  createdAt: string;
  updatedAt: string;
}

