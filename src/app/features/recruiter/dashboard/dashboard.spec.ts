import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AnalyticsService } from '../../../core/services/analytics';
import { NotificationService } from '../../../core/services/notification';
import { Dashboard } from './dashboard';

describe('Recruiter Dashboard', () => {
  let analyticsService: { getRecruiterSummary: ReturnType<typeof vi.fn> };
  let notificationService: { getUnreadCount: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    analyticsService = { getRecruiterSummary: vi.fn() };
    notificationService = { getUnreadCount: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: AnalyticsService, useValue: analyticsService },
        { provide: NotificationService, useValue: notificationService }
      ]
    }).compileComponents();
  });

  it('loads recruiter metrics successfully', () => {
    analyticsService.getRecruiterSummary.mockReturnValue(
      of({
        openJobs: 3,
        totalApplications: 12,
        interviewScheduledCount: 4,
        offeredCount: 2
      })
    );
    notificationService.getUnreadCount.mockReturnValue(of(5));

    const fixture = TestBed.createComponent(Dashboard);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.summary?.openJobs).toBe(3);
    expect(component.unreadNotifications).toBe(5);
    expect(component.errorMessage).toBe('');
    expect(component.isLoading).toBe(false);
  });

  it('shows a recruiter-friendly error when analytics loading fails', () => {
    analyticsService.getRecruiterSummary.mockReturnValue(throwError(() => new Error('boom')));
    notificationService.getUnreadCount.mockReturnValue(of(0));

    const fixture = TestBed.createComponent(Dashboard);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.errorMessage).toBe('Failed to load dashboard metrics.');
    expect(component.isLoading).toBe(false);
  });
});
