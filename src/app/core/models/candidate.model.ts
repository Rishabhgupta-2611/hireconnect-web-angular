export interface AddressDto {
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
}

export interface CandidateProfileResponse {
  profileId?: string;
  userId?: string;
  role?: string;
  fullName: string;
  email: string;
  mobile: string;
  location?: string;
  bio?: string;
  skills?: string[];
  experience?: number;
  resumeUrl?: string;
  resumeName?: string;
  addresses?: AddressDto[];
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProfileEnvelopeResponse {
  role: string;
  candidateProfile?: CandidateProfileResponse;
  recruiterProfile?: any;
}

export interface ApplicationResponse {
  applicationId: string;
  jobId: number;
  jobTitle: string;
  candidateId: string;
  status: string;
  appliedAt: string;
  resumeUrl?: string;
  coverLetter?: string;
}

export interface InterviewResponse {
  interviewId: string;
  applicationId: string;
  jobId: number;
  jobTitle: string;
  candidateId: string;
  recruiterId: string;
  scheduledTime: string;
  status: string;
  meetingLink?: string;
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
  deliveryAttempts?: number;
  failureReason?: string | null;
}

export type NotificationType =
  | 'APPLICATION_SUBMITTED'
  | 'APPLICATION_STATUS_UPDATED'
  | 'APPLICATION_WITHDRAWN'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_RESCHEDULED'
  | 'INTERVIEW_STATUS_UPDATED'
  | 'CANDIDATE_ALERT'
  | 'RECRUITER_ALERT'
  | 'SYSTEM_ALERT';

export type NotificationStatus = 'PENDING' | 'DELIVERED' | 'FAILED' | 'SKIPPED';

export type NotificationChannel = 'IN_APP' | 'EMAIL';
