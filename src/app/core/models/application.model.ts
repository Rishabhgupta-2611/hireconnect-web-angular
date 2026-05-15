export enum ApplicationStatus {
  APPLIED = 'APPLIED',
  SHORTLISTED = 'SHORTLISTED',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  OFFERED = 'OFFERED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN'
}

export interface ApplicationRequest {
  jobId: number; // TypeScript number maps to Java Long
  coverLetter?: string;
  resumeUrl?: string; // Optional — auto-filled from profile if not provided
}

export interface StatusUpdateRequest {
  status: ApplicationStatus;
}

export interface ApplicationResponse {
  applicationId: string;
  jobId: number; // TypeScript number maps to Java Long
  candidateId: string;
  recruiterId: string;
  appliedAt: string;
  updatedAt: string;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeUrl: string;
  jobTitle?: string; // Enriched by backend if available
}

