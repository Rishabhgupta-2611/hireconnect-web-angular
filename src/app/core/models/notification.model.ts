export enum NotificationType {
  APPLICATION_SUBMITTED = 'APPLICATION_SUBMITTED',
  APPLICATION_STATUS_UPDATED = 'APPLICATION_STATUS_UPDATED',
  APPLICATION_WITHDRAWN = 'APPLICATION_WITHDRAWN',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  INTERVIEW_RESCHEDULED = 'INTERVIEW_RESCHEDULED',
  INTERVIEW_CONFIRMED = 'INTERVIEW_CONFIRMED',
  INTERVIEW_CANCELLED = 'INTERVIEW_CANCELLED',
  INTERVIEW_COMPLETED = 'INTERVIEW_COMPLETED',
  INTERVIEW_STATUS_UPDATED = 'INTERVIEW_STATUS_UPDATED',
  JOB_ALERT = 'JOB_ALERT',
  CANDIDATE_ALERT = 'CANDIDATE_ALERT',
  RECRUITER_ALERT = 'RECRUITER_ALERT',
  SYSTEM_ALERT = 'SYSTEM_ALERT'
}

export enum NotificationStatus {
  PENDING = 'PENDING',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED'
}

export enum NotificationChannel {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL'
}

export interface NotificationRequest {
  userId: string;
  type: NotificationType;
  channel: NotificationChannel;
  title: string;
  message: string;
}

export interface NotificationResponse {
  notificationId: string;
  userId: string;
  type: NotificationType;
  channel: NotificationChannel;
  status: NotificationStatus;
  title: string;
  message: string;
  sentAt?: string | null;
  readAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  deliveryAttempts: number;
  failureReason?: string | null;
  read?: boolean;
}

export interface NotificationStatusUpdateRequest {
  status: NotificationStatus;
}

export interface EmailRequest {
  userId?: string;
  to: string;
  subject: string;
  body: string;
  type?: NotificationType;
}

export interface EmailDeliveryResponse {
  notificationId: string;
  status: NotificationStatus;
  message: string;
}
