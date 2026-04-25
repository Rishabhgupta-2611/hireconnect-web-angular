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
  company: string;
  viewCount: number;
}
