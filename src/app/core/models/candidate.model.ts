import { RecruiterProfileResponse } from './recruiter.model';

export interface AddressDto {
  houseNo: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface CandidateProfileResponse {
  profileId: string;
  userId: string;
  role: string;
  fullName: string;
  email: string;
  mobile: string;
  location?: string;
  bio?: string;
  skills: string[];
  experience: number;
  resumeUrl?: string;
  resumeName?: string;
  addresses: AddressDto[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CandidateProfileRequest {
  fullName: string;
  email: string;
  mobile: string;
  location?: string;
  bio?: string;
  skills: string[];
  experience: number;
  addresses: AddressDto[];
}

export interface ProfileEnvelopeResponse {
  role: string;
  candidateProfile?: CandidateProfileResponse;
  recruiterProfile?: RecruiterProfileResponse;
}

export interface ResumeUploadResponse {
  resumeUrl: string;
  resumeName: string;
}

export interface ResumeParseResponse {
  fullName: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string[];
}

export interface SavedJobResponse {
  savedJobId: string;
  jobId: number;
  jobTitle: string;
  title: string;
  companyName: string;
  location: string;
  type: string;
  status: string;
  skills: string[];
  experienceRequired: number;
  minSalary: number;   
  maxSalary: number;   
  savedAt: string;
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
