import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AnalyticsService } from '../../../core/services/analytics';
import { AdminUsers } from '../../../core/services/admin-users';
import { Job } from '../../../core/services/job';
import { NotificationService } from '../../../core/services/notification';
import { SubscriptionService } from '../../../core/services/subscription';
import { Dashboard } from './dashboard';

describe('Admin Dashboard', () => {
  let analyticsService: { getPlatformSummary: ReturnType<typeof vi.fn> };
  let notificationService: { getUnreadCount: ReturnType<typeof vi.fn> };
  let adminUsers: { getAllUsers: ReturnType<typeof vi.fn> };
  let jobService: { getJobs: ReturnType<typeof vi.fn> };
  let subscriptionService: {
    getAllSubscriptions: ReturnType<typeof vi.fn>;
    getAllInvoices: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    analyticsService = { getPlatformSummary: vi.fn() };
    notificationService = { getUnreadCount: vi.fn() };
    adminUsers = { getAllUsers: vi.fn() };
    jobService = { getJobs: vi.fn() };
    subscriptionService = {
      getAllSubscriptions: vi.fn(),
      getAllInvoices: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: AnalyticsService, useValue: analyticsService },
        { provide: NotificationService, useValue: notificationService },
        { provide: AdminUsers, useValue: adminUsers },
        { provide: Job, useValue: jobService },
        { provide: SubscriptionService, useValue: subscriptionService }
      ]
    }).compileComponents();
  });

  it('aggregates admin dashboard metrics across services', () => {
    analyticsService.getPlatformSummary.mockReturnValue(
      of({
        totalApplications: 30,
        shortlistedCount: 8,
        interviewScheduledCount: 5
      })
    );
    notificationService.getUnreadCount.mockReturnValue(of(6));
    adminUsers.getAllUsers.mockReturnValue(
      of([
        { role: 'CANDIDATE' },
        { role: 'CANDIDATE' },
        { role: 'RECRUITER' },
        { role: 'ADMIN' }
      ])
    );
    jobService.getJobs.mockReturnValue(
      of({
        totalElements: 3,
        content: [{ status: 'OPEN' }, { status: 'PAUSED' }, { status: 'CLOSED' }]
      })
    );
    subscriptionService.getAllSubscriptions.mockReturnValue(
      of([{ status: 'ACTIVE' }, { status: 'EXPIRED' }, { status: 'ACTIVE' }])
    );
    subscriptionService.getAllInvoices.mockReturnValue(
      of([
        { paymentStatus: 'COMPLETED', amount: 1000 },
        { paymentStatus: 'PENDING', amount: 500 },
        { paymentStatus: 'COMPLETED', amount: 2500 }
      ])
    );

    const fixture = TestBed.createComponent(Dashboard);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.totalUsers).toBe(4);
    expect(component.candidatesCount).toBe(2);
    expect(component.recruitersCount).toBe(1);
    expect(component.totalJobs).toBe(3);
    expect(component.openJobs).toBe(1);
    expect(component.pausedJobs).toBe(1);
    expect(component.closedJobs).toBe(1);
    expect(component.activeSubscriptions).toBe(2);
    expect(component.totalRevenue).toBe(3500);
    expect(component.unreadNotifications).toBe(6);
    expect(component.summary?.totalApplications).toBe(30);
    expect(component.isLoading).toBe(false);
  });

  it('shows an error when the combined dashboard request fails', () => {
    analyticsService.getPlatformSummary.mockReturnValue(throwError(() => new Error('boom')));
    notificationService.getUnreadCount.mockReturnValue(of(0));
    adminUsers.getAllUsers.mockReturnValue(of([]));
    jobService.getJobs.mockReturnValue(of({ totalElements: 0, content: [] }));
    subscriptionService.getAllSubscriptions.mockReturnValue(of([]));
    subscriptionService.getAllInvoices.mockReturnValue(of([]));

    const fixture = TestBed.createComponent(Dashboard);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.errorMessage).toBe('Failed to load comprehensive dashboard data.');
    expect(component.isLoading).toBe(false);
  });
});
