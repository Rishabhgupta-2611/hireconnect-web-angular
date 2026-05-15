export enum JobStatus {
  OPEN = 'OPEN',
  PAUSED = 'PAUSED',
  CLOSED = 'CLOSED',
  DELETED = 'DELETED'
}

export enum JobType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  INTERNSHIP = 'INTERNSHIP',
  CONTRACT = 'CONTRACT',
  REMOTE = 'REMOTE',
  HYBRID = 'HYBRID',
  APPRENTICESHIP = 'APPRENTICESHIP'
}

export interface JobSearchRequest {
  title?: string;
  category?: string;
  location?: string;
  type?: JobType;
  skill?: string;
  salaryMin?: number;
  salaryMax?: number;
  experienceRequired?: number;
  status?: JobStatus;
  postedBy?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: string;
}

export interface JobRequest {
  title: string;
  category: string;
  type: JobType;
  location: string;
  salaryMin: number;
  salaryMax: number;
  skills: string[];
  experienceRequired: number;
  description: string;
  company?: string;
}

export interface JobResponse {
  jobId: number;
  title: string;
  category: string;
  type: JobType;
  location: string;
  salaryMin: number;
  salaryMax: number;
  skills: string[];
  experienceRequired: number;
  postedBy: string;
  status: JobStatus;
  postedAt: string;
  description: string;
  company?: string;
  viewCount?: number;
}

export interface PagedJobResponse {
  content: JobResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}