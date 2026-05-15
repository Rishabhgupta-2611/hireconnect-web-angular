import { HttpParams } from '@angular/common/http';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AnalyticsService } from './analytics';
import { Api } from './api';
import { Application } from './application';
import { Admin } from './admin';
import { AdminUsers } from './admin-users';
import { Candidate } from './candidate';
import { CandidateProfileService } from './candidate-profile';
import { Interview } from './interview';
import { Job } from './job';
import { MessageService } from './message';
import { NotificationService } from './notification';
import { ProfileService } from './profile';
import { Recruiter } from './recruiter';
import { RecruiterProfileService } from './recruiter-profile';
import { ResumeService } from './resume';
import { SavedJobsService } from './saved-jobs';
import { SubscriptionService } from './subscription';
import { ApplicationStatus } from '../models/application.model';
import { InterviewStatus } from '../models/interview.model';
import { JobStatus, JobType } from '../models/job.model';

function createApiSpy() {
  return {
    get: vi.fn(() => of(null)),
    post: vi.fn(() => of(null)),
    put: vi.fn(() => of(null)),
    patch: vi.fn(() => of(null)),
    delete: vi.fn(() => of(null))
  };
}

function setupService<T>(type: Type<T>) {
  const api = createApiSpy();

  TestBed.configureTestingModule({
    providers: [type, { provide: Api, useValue: api }]
  });

  return {
    service: TestBed.inject(type),
    api
  };
}

describe('Domain services', () => {
  describe('AnalyticsService', () => {
    it('maps analytics endpoints and optional filters', () => {
      const { service, api } = setupService(AnalyticsService);

      service.getRecruiterSummary({ from: '2026-01-01', to: '2026-01-31' });
      service.getRecruiterSummaryById('recruiter-1', { from: '2026-02-01' });
      service.getRecruiterJobsList({ to: '2026-03-01' });
      service.getPlatformSummary();
      service.getJobAnalytics(42, { from: '2026-04-01', to: '2026-04-30' });

      expect(api.get).toHaveBeenNthCalledWith(1, '/analytics/recruiter/me', {
        params: { from: '2026-01-01', to: '2026-01-31' }
      });
      expect(api.get).toHaveBeenNthCalledWith(2, '/analytics/recruiter/recruiter-1', {
        params: { from: '2026-02-01' }
      });
      expect(api.get).toHaveBeenNthCalledWith(3, '/analytics/recruiter/me/jobs', {
        params: { to: '2026-03-01' }
      });
      expect(api.get).toHaveBeenNthCalledWith(4, '/analytics/admin');
      expect(api.get).toHaveBeenNthCalledWith(5, '/analytics/jobs/42', {
        params: { from: '2026-04-01', to: '2026-04-30' }
      });
    });
  });

  describe('Application', () => {
    it('maps application endpoints', () => {
      const { service, api } = setupService(Application);

      service.submitApplication({ jobId: 10, resumeUrl: 'resume.pdf' });
      service.getMyApplications();
      service.getApplicationById('app-1');
      service.withdrawApplication('app-1');
      service.getApplicationsByJob(11);
      service.getApplicationsByJobAndStatus(11, ApplicationStatus.SHORTLISTED);
      service.updateApplicationStatus('app-1', ApplicationStatus.OFFERED);
      service.getMyRecruiterApplications();
      service.getMyRecruiterApplicationsByStatus(ApplicationStatus.APPLIED);
      service.getAllApplications();
      service.getApplicationsByCandidate('candidate-1');
      service.getApplicationsByStatus(ApplicationStatus.REJECTED);
      service.countByJob(11);

      expect(api.post).toHaveBeenCalledWith('/applications', { jobId: 10, resumeUrl: 'resume.pdf' });
      expect(api.get).toHaveBeenNthCalledWith(1, '/applications/candidate/me');
      expect(api.get).toHaveBeenNthCalledWith(2, '/applications/app-1');
      expect(api.put).toHaveBeenCalledWith('/applications/app-1/withdraw', {});
      expect(api.get).toHaveBeenNthCalledWith(3, '/applications/job/11');
      expect(api.get).toHaveBeenNthCalledWith(4, '/applications/job/11', {
        params: { status: ApplicationStatus.SHORTLISTED }
      });
      expect(api.patch).toHaveBeenCalledWith('/applications/app-1/status', {
        status: ApplicationStatus.OFFERED
      });
      expect(api.get).toHaveBeenNthCalledWith(5, '/applications/recruiter/me');
      expect(api.get).toHaveBeenNthCalledWith(6, '/applications/recruiter/me', {
        params: { status: ApplicationStatus.APPLIED }
      });
      expect(api.get).toHaveBeenNthCalledWith(7, '/applications');
      expect(api.get).toHaveBeenNthCalledWith(8, '/applications/candidate/candidate-1');
      expect(api.get).toHaveBeenNthCalledWith(9, '/applications/status/REJECTED');
      expect(api.get).toHaveBeenNthCalledWith(10, '/applications/job/11/count');
    });
  });

  describe('Job', () => {
    it('builds search params for populated filters only', () => {
      const { service, api } = setupService(Job);

      service.getJobs({
        title: 'Java Developer',
        category: '',
        location: 'Bangalore',
        type: JobType.REMOTE,
        skill: 'Spring',
        salaryMin: 1000000,
        experienceRequired: 5,
        status: JobStatus.OPEN,
        page: 2,
        size: 20,
        sortBy: 'postedAt',
        sortDirection: 'DESC'
      });

      const getCalls = api.get.mock.calls as unknown as Array<[string, { params: HttpParams }]>;
      const options = getCalls[0][1];
      const params = options.params;

      expect(api.get).toHaveBeenCalledWith('/jobs', { params });
      expect(params.get('title')).toBe('Java Developer');
      expect(params.get('location')).toBe('Bangalore');
      expect(params.get('type')).toBe(JobType.REMOTE);
      expect(params.get('skill')).toBe('Spring');
      expect(params.get('salaryMin')).toBe('1000000');
      expect(params.get('experienceRequired')).toBe('5');
      expect(params.get('status')).toBe(JobStatus.OPEN);
      expect(params.get('page')).toBe('2');
      expect(params.get('size')).toBe('20');
      expect(params.has('category')).toBe(false);
    });

    it('maps remaining job endpoints', () => {
      const { service, api } = setupService(Job);

      service.getJobById(5);
      service.getMyJobs(JobStatus.PAUSED, 1, 10);
      service.createJob({
        title: 'Architect',
        category: 'IT',
        type: JobType.FULL_TIME,
        location: 'Remote',
        salaryMin: 1,
        salaryMax: 2,
        skills: ['Java'],
        experienceRequired: 7,
        description: 'desc'
      });
      service.updateJob(5, {
        title: 'Lead',
        category: 'IT',
        type: JobType.FULL_TIME,
        location: 'Pune',
        salaryMin: 1,
        salaryMax: 2,
        skills: ['Angular'],
        experienceRequired: 6,
        description: 'desc'
      });
      service.changeJobStatus(5, JobStatus.CLOSED);
      service.deleteJob(5);
      service.getJobsByRecruiter('recruiter-1', JobStatus.OPEN);

      expect(api.get).toHaveBeenNthCalledWith(1, '/jobs/5');

      const getCalls = api.get.mock.calls as unknown as Array<[string, { params: HttpParams }]>;
      const patchCalls = api.patch.mock.calls as unknown as Array<[string, object, { params: HttpParams }]>;
      const myJobsOptions = getCalls[1][1];
      expect(api.get).toHaveBeenNthCalledWith(2, '/jobs/me', { params: myJobsOptions.params });
      expect(myJobsOptions.params.get('status')).toBe(JobStatus.PAUSED);
      expect(myJobsOptions.params.get('page')).toBe('1');
      expect(myJobsOptions.params.get('size')).toBe('10');

      expect(api.post).toHaveBeenCalledWith('/jobs', expect.objectContaining({ title: 'Architect' }));
      expect(api.put).toHaveBeenCalledWith('/jobs/5', expect.objectContaining({ title: 'Lead' }));

      const statusOptions = patchCalls[0][2];
      expect(api.patch).toHaveBeenCalledWith('/jobs/5/status', {}, { params: statusOptions.params });
      expect(statusOptions.params.get('status')).toBe(JobStatus.CLOSED);

      expect(api.delete).toHaveBeenCalledWith('/jobs/5');

      const recruiterOptions = getCalls[2][1];
      expect(api.get).toHaveBeenNthCalledWith(3, '/jobs/recruiter/recruiter-1', {
        params: recruiterOptions.params
      });
      expect(recruiterOptions.params.get('postedBy')).toBe('recruiter-1');
      expect(recruiterOptions.params.get('status')).toBe(JobStatus.OPEN);
    });
  });

  describe('Interview', () => {
    it('maps interview endpoints', () => {
      const { service, api } = setupService(Interview);

      service.getMyInterviews();
      service.confirmInterview('int-1');
      service.rescheduleInterview('int-1', '2026-05-10T10:00:00');
      service.cancelInterview('int-1');
      service.getMyRecruiterInterviews();
      service.scheduleInterview({ applicationId: 'app-1', scheduledAt: '2026-05-10T10:00:00', mode: 'ONLINE' } as never);
      service.completeInterview('int-1');
      service.updateFeedback('int-1', 'Strong candidate');
      service.getByApplicationId('app-1');
      service.getInterviewById('int-1');
      service.getAllAdminInterviews();
      service.getByStatus(InterviewStatus.SCHEDULED);
      service.getByDateRange('2026-05-01', '2026-05-31');

      expect(api.get).toHaveBeenNthCalledWith(1, '/interviews/candidate/me');
      expect(api.patch).toHaveBeenNthCalledWith(1, '/interviews/int-1/confirm', {});
      expect(api.patch).toHaveBeenNthCalledWith(2, '/interviews/int-1/reschedule', {
        newScheduledAt: '2026-05-10T10:00:00'
      });
      expect(api.patch).toHaveBeenNthCalledWith(3, '/interviews/int-1/cancel', {});
      expect(api.get).toHaveBeenNthCalledWith(2, '/interviews/recruiter/me');
      expect(api.post).toHaveBeenCalledWith('/interviews', expect.objectContaining({ applicationId: 'app-1' }));
      expect(api.patch).toHaveBeenNthCalledWith(4, '/interviews/int-1/complete', {});
      expect(api.patch).toHaveBeenNthCalledWith(5, '/interviews/int-1/feedback', { feedback: 'Strong candidate' });
      expect(api.get).toHaveBeenNthCalledWith(3, '/interviews/application/app-1');
      expect(api.get).toHaveBeenNthCalledWith(4, '/interviews/int-1');
      expect(api.get).toHaveBeenNthCalledWith(5, '/interviews/admin/all');
      expect(api.get).toHaveBeenNthCalledWith(6, '/interviews/status/SCHEDULED');
      expect(api.get).toHaveBeenNthCalledWith(7, '/interviews/range', {
        params: { start: '2026-05-01', end: '2026-05-31' }
      });
    });
  });

  describe('NotificationService', () => {
    it('maps notification and email endpoints', () => {
      const { service, api } = setupService(NotificationService);

      service.getMyNotifications();
      service.getUnreadCount();
      service.getNotificationById('note-1');
      service.markAsRead('note-1');
      service.markAllAsRead();
      service.deleteNotification('note-1');
      service.createNotification({ userId: 'user-1', title: 'Hello', message: 'World', channel: 'IN_APP' } as never);
      service.getNotificationsByUser('user-1');
      service.updateStatus('note-1', { deliveryStatus: 'SENT' } as never);
      service.retryNotification('note-1');
      service.sendEmail({ to: 'user@example.com', subject: 'Hi', body: 'Hello' } as never);

      expect(api.get).toHaveBeenNthCalledWith(1, '/notifications/me');
      expect(api.get).toHaveBeenNthCalledWith(2, '/notifications/me/unread-count');
      expect(api.get).toHaveBeenNthCalledWith(3, '/notifications/note-1');
      expect(api.patch).toHaveBeenNthCalledWith(1, '/notifications/note-1/read', {});
      expect(api.patch).toHaveBeenNthCalledWith(2, '/notifications/read-all', {});
      expect(api.delete).toHaveBeenCalledWith('/notifications/note-1');
      expect(api.post).toHaveBeenNthCalledWith(1, '/notifications', expect.objectContaining({ title: 'Hello' }));
      expect(api.get).toHaveBeenNthCalledWith(4, '/notifications/user/user-1');
      expect(api.patch).toHaveBeenNthCalledWith(3, '/notifications/note-1/status', expect.objectContaining({ deliveryStatus: 'SENT' }));
      expect(api.post).toHaveBeenNthCalledWith(2, '/notifications/note-1/retry', {});
      expect(api.post).toHaveBeenNthCalledWith(3, '/notifications/email', expect.objectContaining({ subject: 'Hi' }));
    });
  });

  describe('SubscriptionService', () => {
    it('maps subscription and invoice endpoints', () => {
      const { service, api } = setupService(SubscriptionService);

      service.getPlans();
      service.subscribe({ plan: 'PRO', paymentMode: 'CARD' } as never);
      service.getMySubscription();
      service.getMySubscriptionHistory();
      service.getSubscriptionById(1);
      service.getSubscriptionsByRecruiter('recruiter-1');
      service.getCurrentSubscriptionByRecruiter('recruiter-1');
      service.changePlan(1, { plan: 'ENTERPRISE' } as never);
      service.cancelSubscription(1);
      service.renewSubscription(1);
      service.renewSubscription(2, { paymentMode: 'UPI' } as never);
      service.getAllSubscriptions();
      service.getMyInvoices();
      service.getInvoiceById(3);
      service.getInvoicesByRecruiter('recruiter-1');
      service.getAllInvoices();

      expect(api.get).toHaveBeenNthCalledWith(1, '/subscriptions/plans');
      expect(api.post).toHaveBeenCalledWith('/subscriptions', expect.objectContaining({ plan: 'PRO' }));
      expect(api.get).toHaveBeenNthCalledWith(2, '/subscriptions/me');
      expect(api.get).toHaveBeenNthCalledWith(3, '/subscriptions/me/history');
      expect(api.get).toHaveBeenNthCalledWith(4, '/subscriptions/1');
      expect(api.get).toHaveBeenNthCalledWith(5, '/subscriptions/recruiter/recruiter-1');
      expect(api.get).toHaveBeenNthCalledWith(6, '/subscriptions/recruiter/recruiter-1/current');
      expect(api.patch).toHaveBeenNthCalledWith(1, '/subscriptions/1/plan', expect.objectContaining({ plan: 'ENTERPRISE' }));
      expect(api.patch).toHaveBeenNthCalledWith(2, '/subscriptions/1/cancel', {});
      expect(api.patch).toHaveBeenNthCalledWith(3, '/subscriptions/1/renew', {});
      expect(api.patch).toHaveBeenNthCalledWith(4, '/subscriptions/2/renew', expect.objectContaining({ paymentMode: 'UPI' }));
      expect(api.get).toHaveBeenNthCalledWith(7, '/subscriptions');
      expect(api.get).toHaveBeenNthCalledWith(8, '/invoices/me');
      expect(api.get).toHaveBeenNthCalledWith(9, '/invoices/3');
      expect(api.get).toHaveBeenNthCalledWith(10, '/invoices/recruiter/recruiter-1');
      expect(api.get).toHaveBeenNthCalledWith(11, '/invoices');
    });
  });

  describe('Admin', () => {
    it('maps admin endpoints', () => {
      const { service, api } = setupService(Admin);

      service.getAllUsers();
      service.suspendUser('user-1');
      service.activateUser('user-1');

      expect(api.get).toHaveBeenCalledWith('/auth/admin/users');
      expect(api.patch).toHaveBeenNthCalledWith(1, '/auth/admin/users/user-1/suspend', {});
      expect(api.patch).toHaveBeenNthCalledWith(2, '/auth/admin/users/user-1/activate', {});
    });
  });

  describe('AdminUsers', () => {
    it('maps admin user endpoints', () => {
      const { service, api } = setupService(AdminUsers);

      service.getAllUsers();
      service.suspendUser('user-2');
      service.activateUser('user-2');

      expect(api.get).toHaveBeenCalledWith('/auth/admin/users');
      expect(api.patch).toHaveBeenNthCalledWith(1, '/auth/admin/users/user-2/suspend', {});
      expect(api.patch).toHaveBeenNthCalledWith(2, '/auth/admin/users/user-2/activate', {});
    });
  });

  describe('Candidate and Recruiter profile services', () => {
    it('maps candidate profile endpoints', () => {
      const { service, api } = setupService(Candidate);

      service.getMyProfile();
      service.updateProfile('candidate-1', { headline: 'Engineer' });

      expect(api.get).toHaveBeenCalledWith('/profiles/me');
      expect(api.put).toHaveBeenCalledWith('/profiles/candidates/candidate-1', { headline: 'Engineer' });
    });

    it('maps recruiter profile endpoints', () => {
      const { service, api } = setupService(Recruiter);

      service.getMyProfile();
      service.updateProfile('recruiter-1', { company: 'HireConnect' });

      expect(api.get).toHaveBeenCalledWith('/profiles/me');
      expect(api.put).toHaveBeenCalledWith('/profiles/recruiters/recruiter-1', { company: 'HireConnect' });
    });
  });

  describe('ProfileService', () => {
    it('maps profile lookup endpoints and search params', () => {
      const { service, api } = setupService(ProfileService);

      service.getMyProfile();
      service.getCandidateProfileById('candidate-1');
      service.getRecruiterProfileById('recruiter-1');
      service.getProfileByProfileId('profile-1');
      service.searchProfile('user@example.com', '9876543210');
      service.getAllCandidateProfiles();
      service.getAllRecruiterProfiles();

      expect(api.get).toHaveBeenNthCalledWith(1, '/profiles/me');
      expect(api.get).toHaveBeenNthCalledWith(2, '/profiles/candidates/candidate-1');
      expect(api.get).toHaveBeenNthCalledWith(3, '/profiles/recruiters/recruiter-1');
      expect(api.get).toHaveBeenNthCalledWith(4, '/profiles/by-profile/profile-1');
      expect(api.get).toHaveBeenNthCalledWith(5, '/profiles/search', {
        params: { email: 'user@example.com', mobile: '9876543210' }
      });
      expect(api.get).toHaveBeenNthCalledWith(6, '/profiles/candidates');
      expect(api.get).toHaveBeenNthCalledWith(7, '/profiles/recruiters');
    });
  });

  describe('CandidateProfileService', () => {
    it('maps candidate profile crud endpoints', () => {
      const { service, api } = setupService(CandidateProfileService);

      service.createProfile({ headline: 'Engineer' } as never);
      service.getProfile('candidate-1');
      service.updateProfile('candidate-1', { headline: 'Senior Engineer' } as never);
      service.deleteProfile('candidate-1');

      expect(api.post).toHaveBeenCalledWith('/profiles/candidates', expect.objectContaining({ headline: 'Engineer' }));
      expect(api.get).toHaveBeenCalledWith('/profiles/candidates/candidate-1');
      expect(api.put).toHaveBeenCalledWith('/profiles/candidates/candidate-1', expect.objectContaining({ headline: 'Senior Engineer' }));
      expect(api.delete).toHaveBeenCalledWith('/profiles/candidates/candidate-1');
    });
  });

  describe('RecruiterProfileService', () => {
    it('maps recruiter profile crud endpoints', () => {
      const { service, api } = setupService(RecruiterProfileService);

      service.createProfile({ companyName: 'HireConnect' } as never);
      service.getProfile('recruiter-1');
      service.updateProfile('recruiter-1', { companyName: 'HireConnect Labs' } as never);
      service.deleteProfile('recruiter-1');

      expect(api.post).toHaveBeenCalledWith('/profiles/recruiters', expect.objectContaining({ companyName: 'HireConnect' }));
      expect(api.get).toHaveBeenCalledWith('/profiles/recruiters/recruiter-1');
      expect(api.put).toHaveBeenCalledWith('/profiles/recruiters/recruiter-1', expect.objectContaining({ companyName: 'HireConnect Labs' }));
      expect(api.delete).toHaveBeenCalledWith('/profiles/recruiters/recruiter-1');
    });
  });

  describe('SavedJobsService', () => {
    it('maps saved jobs endpoints', () => {
      const { service, api } = setupService(SavedJobsService);

      service.getSavedJobs();
      service.saveJob(7);
      service.unsaveJob(7);

      expect(api.get).toHaveBeenCalledWith('/profiles/saved-jobs');
      expect(api.post).toHaveBeenCalledWith('/profiles/saved-jobs/7', {});
      expect(api.delete).toHaveBeenCalledWith('/profiles/saved-jobs/7');
    });
  });

  describe('ResumeService', () => {
    it('uploads and parses resume files as form data', () => {
      const { service, api } = setupService(ResumeService);
      const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' });

      service.uploadResume(file);
      service.parseResume(file);

      const postCalls = api.post.mock.calls as unknown as Array<[string, FormData]>;
      const uploadBody = postCalls[0][1];
      const parseBody = postCalls[1][1];

      expect(api.post).toHaveBeenNthCalledWith(1, '/profiles/resume', uploadBody);
      expect(uploadBody.get('file')).toBe(file);
      expect(api.post).toHaveBeenNthCalledWith(2, '/profiles/resume/parse', parseBody);
      expect(parseBody.get('file')).toBe(file);
    });
  });

  describe('MessageService', () => {
    it('maps messaging endpoints', () => {
      const { service, api } = setupService(MessageService);

      service.sendMessage({ receiverId: 'user-2', content: 'Hello' });
      service.getMyMessages();
      service.getConversation('user-2');
      service.markAsRead(9);

      expect(api.post).toHaveBeenCalledWith('/notifications/messages', { receiverId: 'user-2', content: 'Hello' });
      expect(api.get).toHaveBeenNthCalledWith(1, '/notifications/messages/me');
      expect(api.get).toHaveBeenNthCalledWith(2, '/notifications/messages/conversation/user-2');
      expect(api.patch).toHaveBeenCalledWith('/notifications/messages/9/read', {});
    });
  });
});
