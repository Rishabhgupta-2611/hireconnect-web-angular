export enum ApplicationStatus {
  APPLIED = 'APPLIED',
  SHORTLISTED = 'SHORTLISTED',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  OFFERED = 'OFFERED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN'
}

export interface ApplicationRequest {
  jobId: number;
  coverLetter?: string;
  resumeUrl: string;
}

export interface StatusUpdateRequest {
  status: ApplicationStatus;
}

export interface ApplicationResponse {
  applicationId: string;
  jobId: number;
  candidateId: string;
  recruiterId: string;
  appliedAt: string;
  updatedAt: string;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeUrl: string;
}

