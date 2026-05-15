import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Application } from '../../../core/services/application';
import { Auth } from '../../../core/services/auth';
import { Interview } from '../../../core/services/interview';
import { NotificationService } from '../../../core/services/notification';
import { Dashboard } from './dashboard';

describe('Candidate Dashboard', () => {
  let applicationService: { getMyApplications: ReturnType<typeof vi.fn> };
  let interviewService: { getMyInterviews: ReturnType<typeof vi.fn> };
  let notificationService: { getUnreadCount: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    applicationService = { getMyApplications: vi.fn() };
    interviewService = { getMyInterviews: vi.fn() };
    notificationService = { getUnreadCount: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: Application, useValue: applicationService },
        { provide: Interview, useValue: interviewService },
        { provide: NotificationService, useValue: notificationService },
        { provide: Auth, useValue: {} }
      ]
    }).compileComponents();
  });

  it('loads dashboard stats successfully', () => {
    applicationService.getMyApplications.mockReturnValue(of([{ applicationId: '1' }, { applicationId: '2' }]));
    interviewService.getMyInterviews.mockReturnValue(
      of([
        { status: 'SCHEDULED' },
        { status: 'CONFIRMED' },
        { status: 'CANCELLED' }
      ])
    );
    notificationService.getUnreadCount.mockReturnValue(of(4));

    const fixture = TestBed.createComponent(Dashboard);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.totalApplications).toBe(2);
    expect(component.upcomingInterviews).toBe(2);
    expect(component.unreadNotifications).toBe(4);
    expect(component.isLoading).toBe(false);
  });

  it('clears the loading state even when downstream calls fail', () => {
    applicationService.getMyApplications.mockReturnValue(throwError(() => new Error('no apps')));
    interviewService.getMyInterviews.mockReturnValue(throwError(() => new Error('no interviews')));
    notificationService.getUnreadCount.mockReturnValue(throwError(() => new Error('no notifications')));

    const fixture = TestBed.createComponent(Dashboard);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.totalApplications).toBe(0);
    expect(component.upcomingInterviews).toBe(0);
    expect(component.unreadNotifications).toBe(0);
    expect(component.isLoading).toBe(false);
  });
});
